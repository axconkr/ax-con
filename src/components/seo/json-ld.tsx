export function OrganizationJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.ax-con.com/#org",
    name: "AX-Consulting",
    alternateName: "AX컨설팅",
    url: "https://www.ax-con.com",
    logo: "https://www.ax-con.com/brand/icon-512.png",
    description:
      "중소 제조·의료·전통산업을 대상으로 업무지능화와 Physical AI 도입을 POC로 검증하고 구축하는 AI 전환(AX) 기술 컨설팅 회사.",
    email: "axcon@ax-con.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "봉은사로 121",
      addressLocality: "강남구",
      addressRegion: "서울특별시",
      addressCountry: "KR",
    },
    telephone: "+82-10-4739-0704",
    sameAs: [],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+82-10-4739-0704",
      email: "axcon@ax-con.com",
      contactType: "customer service",
      availableLanguage: ["Korean"],
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export function LocalBusinessJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "AX-Consulting",
    description:
      "중소기업 AI 자동화 컨설팅 전문. AI 컨설팅, 업무 자동화, AI 교육 서비스 제공.",
    url: "https://www.ax-con.com",
    email: "axcon@ax-con.com",
    priceRange: "$$",
    telephone: "+82-10-4739-0704",
    address: {
      "@type": "PostalAddress",
      streetAddress: "봉은사로 121",
      addressLocality: "강남구",
      addressRegion: "서울특별시",
      addressCountry: "KR",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: "37.5087",
      longitude: "127.0632",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export function ServiceJsonLd({
  name,
  description,
  url,
}: {
  name: string
  description: string
  url: string
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url,
    provider: {
      "@type": "Organization",
      name: "AX-Consulting",
      url: "https://www.ax-con.com",
    },
    areaServed: {
      "@type": "Country",
      name: "South Korea",
    },
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export function FAQJsonLd({
  faqs,
}: {
  faqs: { question: string; answer: string }[]
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
