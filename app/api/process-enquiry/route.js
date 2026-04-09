import OpenAI from 'openai/index.mjs'
import { NextResponse } from 'next/server'
import { SYSTEM_PROMPT, buildUserPrompt } from '@/lib/prompts'

export async function POST(request) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Server misconfiguration', details: 'OPENROUTER_API_KEY is not set' },
        { status: 500 }
      )
    }

    const client = new OpenAI({
      apiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'NSP Cases Enquiry Processor',
      },
    })

    const body = await request.json()
    const { emailText, attachmentBase64, attachmentName } = body

    if (!emailText?.trim()) {
      return NextResponse.json({ error: 'Email text is required' }, { status: 400 })
    }

    const attachmentPresent = !!attachmentBase64

    const response = await client.chat.completions.create({
      model: 'anthropic/claude-haiku-4-5',
      max_tokens: 1500,
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPT,
        },
        {
          role: 'user',
          content: buildUserPrompt(emailText, attachmentPresent),
        },
      ],
    })

    const rawText = response.choices[0]?.message?.content ?? ''

    let parsed
    try {
      parsed = JSON.parse(rawText)
    } catch {
      // Try to extract JSON if wrapped in anything
      const match = rawText.match(/\{[\s\S]*\}/)
      if (match) {
        parsed = JSON.parse(match[0])
      } else {
        throw new Error('Model returned a non-JSON response')
      }
    }

    // Attach metadata
    parsed.raw_email = emailText
    parsed.processed_at = new Date().toISOString()

    return NextResponse.json(parsed)
  } catch (error) {
    console.error('Process enquiry error:', error)

    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      {
        error: 'Failed to process enquiry',
        details: message,
      },
      { status: 500 }
    )
  }
}
