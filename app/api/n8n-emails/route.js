import { NextResponse } from 'next/server'

export async function GET() {
  const webhookUrl = process.env.N8N_WEBHOOK_URL

  if (!webhookUrl) {
    return NextResponse.json(
      { error: 'N8N_WEBHOOK_URL is not set in .env' },
      { status: 500 }
    )
  }

  try {
    const res = await fetch(webhookUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      // 10 second timeout
      signal: AbortSignal.timeout(10000),
    })

    if (!res.ok) {
      throw new Error(`n8n responded with ${res.status}`)
    }

    const raw = await res.json()
    console.log('[n8n raw response]', JSON.stringify(raw, null, 2))

    // n8n wraps each item as { json: { ...emailFields } }
    // but may also return a flat array or nest under .emails / .data
    const items = Array.isArray(raw) ? raw : raw.emails ?? raw.data ?? []

    const emails = items.map((item, i) => {
      // Unwrap n8n's { json: {...} } envelope if present
      const d = item.json ?? item
      return {
        id: d.id ?? d.messageId ?? String(i),
        from: normalizeFrom(d.from ?? d.sender ?? ''),
        subject: normalizeString(d.subject) ?? '(no subject)',
        date: normalizeString(d.date ?? d.receivedAt) ?? '',
        snippet: d.snippet ?? d.text?.slice(0, 120) ?? '',
        body: d.text ?? d.body ?? d.html ?? '',
      }
    })

    return NextResponse.json({ emails })
  } catch (err) {
    return NextResponse.json(
      { error: err.message ?? 'Failed to reach n8n webhook' },
      { status: 502 }
    )
  }
}

// n8n returns from/subject/date as objects or strings depending on Simplify setting
function normalizeFrom(from) {
  if (!from) return ''
  if (typeof from === 'string') return from
  // { value: [{name, address}], text: "Name <addr>" }
  if (from.text) return from.text
  if (Array.isArray(from.value) && from.value[0]) {
    const { name, address } = from.value[0]
    return name ? `${name} <${address}>` : address ?? ''
  }
  if (Array.isArray(from) && from[0]) {
    const { name, address } = from[0]
    return name ? `${name} <${address}>` : address ?? ''
  }
  return String(from)
}

function normalizeString(val) {
  if (!val) return ''
  if (typeof val === 'string') return val
  if (typeof val === 'object' && val.text) return val.text
  return String(val)
}
