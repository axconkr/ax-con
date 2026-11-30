import { NextResponse } from "next/server"
import { Resend } from "resend"

// 홈(public/home.html)의 진단 신청·AI 벙커 문의 폼 접수 → axconkr@gmail.com 으로 메일 발송
const TO = "axconkr@gmail.com"
const FROM = process.env.RESEND_FROM_EMAIL || "AX-Consulting <axcon@ax-con.com>"
const FALLBACK_FROM = "AX-Consulting <onboarding@resend.dev>"
const TYPES = ["무료 진단", "AI 벙커 3133 교육·공간", "기타"] as const

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "")
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: "요청 형식이 올바르지 않습니다." }, { status: 400 })
  }

  // 스팸 방지: 사람에게는 보이지 않는 칸이 채워져 있으면 접수한 척하고 버린다
  if (clip(body.website, 200)) return NextResponse.json({ ok: true })

  const type = TYPES.includes(body.type as (typeof TYPES)[number]) ? (body.type as string) : "기타"
  const company = clip(body.company, 100)
  const contact = clip(body.contact, 100)
  const message = clip(body.message, 2000)
  if (!company || !contact) {
    return NextResponse.json({ ok: false, message: "회사명과 연락처를 입력해 주세요." }, { status: 400 })
  }

  const key = process.env.RESEND_API_KEY
  if (!key) {
    return NextResponse.json({ ok: false, message: "메일 발송 설정이 없습니다." }, { status: 503 })
  }

  const subject = `[${type}] ${company}`
  const text = `문의 종류: ${type}\n회사명: ${company}\n연락처: ${contact}\n\n내용:\n${message || "(없음)"}\n\n— www.ax-con.com 접수`
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6">
<p><b>문의 종류</b>: ${esc(type)}<br><b>회사명</b>: ${esc(company)}<br><b>연락처</b>: ${esc(contact)}</p>
<p><b>내용</b><br>${esc(message || "(없음)").replace(/\n/g, "<br>")}</p>
<p style="color:#5f6775;font-size:13px">www.ax-con.com 접수</p></div>`

  const resend = new Resend(key)
  const replyTo = /@/.test(contact) ? contact : undefined
  let { error } = await resend.emails.send({ from: FROM, to: TO, subject, text, html, replyTo })
  if (error) {
    // 발신 도메인이 Resend에서 인증되지 않은 경우 기본 발신 주소로 다시 보낸다
    ;({ error } = await resend.emails.send({ from: FALLBACK_FROM, to: TO, subject, text, html, replyTo }))
  }
  if (error) {
    console.error("inquiry send failed", error)
    return NextResponse.json({ ok: false, message: "접수 중 오류가 났습니다." }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
