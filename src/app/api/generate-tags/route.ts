import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

const apiKey = process.env.GEMINI_API_KEY
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null

function parseTagsFromResponse(text: string): string[] {
  const trimmed = text.trim()
  const jsonMatch = trimmed.match(/\[[\s\S]*?\]/)
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as unknown
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === 'string')
          .map(tag => tag.trim())
          .filter(Boolean)
          .slice(0, 5)
      }
    } catch {
      // fall through to empty array
    }
  }
  return []
}

export async function POST(request: NextRequest) {
  if (!ai || !apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY가 설정되지 않았습니다.' },
      { status: 500 }
    )
  }

  try {
    const { title, content } = (await request.json()) as {
      title?: string
      content?: string
    }

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: '메모 내용이 필요합니다.' },
        { status: 400 }
      )
    }

    const prompt = `다음 메모의 제목과 내용을 분석하여 관련 태그를 생성해주세요.
- 태그는 한국어로 작성
- 최대 5개까지만 생성
- 짧고 명확한 키워드로 작성
- JSON 배열 형식으로만 응답 (예: ["태그1", "태그2"])

제목: ${title ?? '(없음)'}
내용: ${content}`

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
    })

    const text = response.text ?? ''
    const tags = parseTagsFromResponse(text)

    return NextResponse.json({ tags })
  } catch {
    return NextResponse.json(
      { error: '태그 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
