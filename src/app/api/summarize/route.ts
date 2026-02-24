import { GoogleGenAI } from '@google/genai'
import { NextRequest, NextResponse } from 'next/server'

const apiKey = process.env.GEMINI_API_KEY
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null

export async function POST(request: NextRequest) {
  if (!ai || !apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY가 설정되지 않았습니다.' },
      { status: 500 }
    )
  }

  try {
    const { content } = (await request.json()) as { content?: string }

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: '메모 내용이 필요합니다.' },
        { status: 400 }
      )
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `다음 메모 내용을 한국어로 간결하게 요약해주세요:\n\n${content}`,
    })

    const summary = response.text ?? ''

    return NextResponse.json({ summary })
  } catch {
    return NextResponse.json(
      { error: '요약 생성에 실패했습니다.' },
      { status: 500 }
    )
  }
}
