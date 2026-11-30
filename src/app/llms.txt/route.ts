import { CATEGORIES, getAllPosts } from "@/lib/blog"

// llms.txt: AI 검색·답변 엔진용 사이트 요약. 블로그 글이 발행되면 빌드 때 자동으로 목록에 들어간다.
export const dynamic = "force-static"

const BASE = "https://www.ax-con.com"

export function GET() {
  const posts = getAllPosts()
  const byCategory = Object.entries(CATEGORIES).map(([key, c]) => {
    const items = posts.filter((p) => p.category === key)
    if (items.length === 0) return ""
    return [
      `### ${c.label}`,
      ...items.map((p) => `- [${p.title}](${BASE}/blog/${p.slug}): ${p.description}`),
    ].join("\n")
  })

  const body = `# AX-Consulting

> AX-Consulting은 직원 10명 이상의 중소 제조·의료·전통산업 기업을 대상으로 AI 전환(AX)을 진단, POC, 구축, 교육까지 진행하는 기술 컨설팅 회사입니다. 사무 업무를 AI로 처리하는 업무지능화와 설비·로봇에 AI를 적용하는 Physical AI를 다루며, POC는 현장에 따라 2~4주로 진행하고 사전에 합의한 성공 기준에 못 미치면 POC 비용의 50%를 환불합니다.

## 서비스
- 업무지능화: 문서·보고서·견적서 작성 자동화, 사내 문서 검색(RAG), MES·ERP 연동 AI, 업무 AI 에이전트
- Physical AI: AMR·SLAM 공장 내 물류, 카메라 품질 검사, 숙련공 작업 데이터 수집과 로봇 모방학습, 현장용 On-device LLM
- AX 진단 · POC: 업무·데이터 진단, 성공 기준 수치 합의, 실제 데이터로 작동하는 결과물, ROI 보고와 확산 로드맵
- 임직원 AX 교육: 비개발 직원 대상 실습형 교육 (오프라인 실습 공간 AI 벙커 3133)

## 대상
- 컨설팅·구축: 직원 10명 이상, 연매출 10억원 이상 중소기업 (제조, 병의원·클리닉, 전통산업, 협회·기관)
- 1인 사업자·소규모 사업장: 교육 프로그램으로 안내

## 진행 방식과 비용
- 30분 진단 상담 무료
- POC: 현장 규모와 데이터 상태에 따라 2~4주, 범위별 견적, 합의 기준 미달 시 POC 비용 50% 환불
- 단일 업무 자동화 구축: 500만원부터
- 보안: 민감한 데이터는 사내 설치형 소형 언어모델(sLLM)이나 국내 클라우드로 구성, 개인정보는 마스킹 후 처리

## 주요 페이지
- [홈](${BASE}/): 서비스, Physical AI, POC 진행 방식, 강점, FAQ, 무료 진단 신청
- [AX 인사이트 블로그](${BASE}/blog): 중소기업 AI 전환 실무 글

## AX 인사이트 글
${byCategory.filter(Boolean).join("\n\n")}

## 연락
- 이메일: phillip.hong@ax-con.com
- 웹사이트: ${BASE}/
`

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
