#!/usr/bin/env node
// ax-con.com AEO·GEO 점검. 실제 사이트(기본 https://www.ax-con.com)를 읽어 문제 목록을 JSON으로 낸다.
// 사용: node scripts/geo-audit.mjs [baseUrl] > report.json
// 각 이슈의 fix: "auto" = 메타·구조화 데이터처럼 정해진 규칙으로 고칠 수 있는 것, "review" = 사람 확인이 필요한 것.

const BASE = (process.argv[2] || "https://www.ax-con.com").replace(/\/$/, "")
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "Yeti"]
const OLD_PATHS = ["/about", "/cases", "/pricing", "/contact", "/services/consulting", "/industries/manufacturing"]
const issues = []
const add = (url, check, severity, fix, detail) => issues.push({ url, check, severity, fix, detail })

async function get(url, opts = {}) {
  try {
    const r = await fetch(url, { redirect: "manual", headers: { "user-agent": "ax-con-geo-audit/1.0" }, ...opts })
    const text = r.status === 200 ? await r.text() : ""
    return { status: r.status, location: r.headers.get("location"), text }
  } catch (e) {
    return { status: 0, error: String(e), text: "" }
  }
}

const pick = (re, s) => (s.match(re) || [])[1]
const attr = (s, name) => pick(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)`, "i"), s)
  ?? pick(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, "i"), s)

function checkHtml(url, html, { isPost = false } = {}) {
  const title = pick(/<title[^>]*>([^<]*)<\/title>/i, html)?.trim() ?? ""
  if (!title) add(url, "title", "high", "auto", "title 없음")
  else if (title.length > 65) add(url, "title", "low", "auto", `title ${title.length}자 (65자 이하 권장)`)
  const desc = attr(html, "description") ?? ""
  if (!desc) add(url, "meta-description", "high", "auto", "description 없음")
  else if (desc.length < 50 || desc.length > 170) add(url, "meta-description", "low", "auto", `description ${desc.length}자 (50~170자 권장)`)
  if (!/<link[^>]+rel=["']canonical["']/i.test(html)) add(url, "canonical", "medium", "auto", "canonical 없음")
  if (!attr(html, "og:image")) add(url, "og-image", "medium", "auto", "og:image 없음")
  const h1 = (html.match(/<h1[\s>]/gi) || []).length
  if (h1 !== 1) add(url, "h1", "medium", "auto", `h1 ${h1}개 (1개 권장)`)
  const imgs = html.match(/<img\b[^>]*>/gi) || []
  const noAlt = imgs.filter((t) => !/\balt=/i.test(t)).length
  if (noAlt) add(url, "img-alt", "medium", "auto", `alt 없는 이미지 ${noAlt}개`)
  const blocks = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1])
  const types = []
  for (const b of blocks) {
    try {
      const j = JSON.parse(b)
      const walk = (n) => { if (Array.isArray(n)) n.forEach(walk); else if (n && typeof n === "object") { if (n["@type"]) types.push(n["@type"]); if (n["@graph"]) walk(n["@graph"]) } }
      walk(j)
    } catch { add(url, "json-ld", "high", "auto", "JSON-LD 파싱 실패") }
  }
  if (!blocks.length) add(url, "json-ld", "high", "auto", "구조화 데이터 없음")
  if (isPost && !types.includes("BlogPosting")) add(url, "json-ld", "medium", "auto", "BlogPosting 구조화 데이터 없음")
  if (url === BASE + "/") {
    for (const t of ["Organization|ProfessionalService", "FAQPage", "WebSite"]) {
      if (!types.some((x) => new RegExp(`^(${t})$`).test(x))) add(url, "json-ld", "medium", "auto", `${t} 없음`)
    }
  }
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ")
  if (text.length < 600 && !/\/blog(\/category\/[^/]+)?$/.test(url)) add(url, "thin-content", "medium", "review", `본문 텍스트 ${text.length}자 (서버 렌더링 확인 필요)`)
  return { title, types }
}

const report = { base: BASE, checkedAt: new Date().toISOString(), pages: [] }

const robots = await get(`${BASE}/robots.txt`)
if (robots.status !== 200) add(`${BASE}/robots.txt`, "robots", "high", "auto", `HTTP ${robots.status}`)
else for (const bot of AI_BOTS) {
  const re = new RegExp(`User-Agent:\\s*${bot}\\s*\\n(?:[^\\n]+\\n)*?Disallow:\\s*/\\s*$`, "im")
  if (re.test(robots.text)) add(`${BASE}/robots.txt`, "robots-ai", "high", "auto", `${bot} 차단됨`)
}

const llms = await get(`${BASE}/llms.txt`)
if (llms.status !== 200) add(`${BASE}/llms.txt`, "llms-txt", "high", "auto", `HTTP ${llms.status}`)

const sm = await get(`${BASE}/sitemap.xml`)
const urls = sm.status === 200 ? [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]) : []
if (!urls.length) add(`${BASE}/sitemap.xml`, "sitemap", "high", "auto", `사이트맵을 읽지 못함 (HTTP ${sm.status})`)

for (const u of urls) {
  const url = u.replace("https://www.ax-con.com", BASE)
  if (url.endsWith(".txt")) continue
  const r = await get(url)
  if (r.status === 308 || r.status === 301) { const r2 = await get(new URL(r.location, url).href); r.status = r2.status; r.text = r2.text }
  if (r.status !== 200) { add(url, "status", "high", "review", `HTTP ${r.status}`); continue }
  const isPost = /\/blog\/[^/]+$/.test(url) && !/\/category\//.test(url)
  const res = checkHtml(url, r.text, { isPost })
  report.pages.push({ url, ...res })
  if (isPost && llms.status === 200 && !llms.text.includes(url.replace(BASE, "https://www.ax-con.com"))) {
    add(url, "llms-txt", "medium", "auto", "llms.txt에 이 글이 없음 (재배포 필요)")
  }
}

for (const p of OLD_PATHS) {
  const r = await get(BASE + p)
  if (![301, 308].includes(r.status)) add(BASE + p, "redirect", "medium", "auto", `이전 페이지가 리다이렉트되지 않음 (HTTP ${r.status})`)
}

const key = process.env.INDEXNOW_KEY
if (key) {
  const k = await get(`${BASE}/${key}.txt`)
  if (k.status !== 200 || k.text.trim() !== key) add(`${BASE}/${key}.txt`, "indexnow-key", "medium", "auto", "IndexNow 키 파일 확인 실패")
}

report.issues = issues
report.summary = {
  pages: report.pages.length,
  high: issues.filter((i) => i.severity === "high").length,
  medium: issues.filter((i) => i.severity === "medium").length,
  low: issues.filter((i) => i.severity === "low").length,
}
console.log(JSON.stringify(report, null, 2))
