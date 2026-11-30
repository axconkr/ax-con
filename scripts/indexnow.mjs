#!/usr/bin/env node
// 사이트맵의 URL을 IndexNow로 알린다 (Bing·네이버 등 IndexNow 참여 검색엔진이 공유받음).
// 사용: node scripts/indexnow.mjs [url ...]   인자가 없으면 사이트맵 전체를 보낸다.
// 키는 public/<key>.txt 파일 이름에서 읽는다.
import { readdirSync } from "node:fs"

const HOST = "www.ax-con.com"
const key = readdirSync("public").map((f) => f.match(/^([a-f0-9]{32})\.txt$/)?.[1]).find(Boolean)
if (!key) { console.error("IndexNow 키 파일(public/<32자리>.txt)이 없습니다."); process.exit(1) }

let urls = process.argv.slice(2)
if (!urls.length) {
  const sm = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
  urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList: urls }),
})
console.log(JSON.stringify({ status: r.status, submitted: urls.length }))
