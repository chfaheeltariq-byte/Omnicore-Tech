const json = (statusCode, body) =>
  new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json',
    },
  })

const normalizeMessages = (messages) =>
  Array.isArray(messages)
    ? messages
        .filter((message) => message && (message.sender === 'user' || message.sender === 'bot') && typeof message.text === 'string')
        .slice(-12)
        .map((message) => ({
          role: message.sender === 'user' ? 'user' : 'assistant',
          content: message.text.slice(0, 1200),
        }))
    : []

export default async (request) => {
  if (request.method !== 'POST') {
    return json(405, { error: 'Method not allowed' })
  }

  let body

  try {
    body = await request.json()
  } catch {
    return json(400, { error: 'Invalid JSON payload.' })
  }

  const messages = normalizeMessages(body.messages)

  if (!messages.length) {
    return json(400, { error: 'Please send a message first.' })
  }

  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_BASE_URL) {
    return json(500, { error: 'Chat is not configured yet.' })
  }

  try {
    const response = await fetch(`${process.env.OPENAI_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5.2',
        messages: [
          {
            role: 'system',
            content:
              'You are the OmniCore Tech website assistant. Help visitors understand OmniCore services: websites, POS systems, ERP, school management systems, AI integration, automation, testing, and project planning. Keep replies concise, practical, and friendly. Ask one useful follow-up question when needed. Do not invent prices or guarantees.',
          },
          ...messages,
        ],
      }),
    })

    let payload

    try {
      payload = await response.json()
    } catch {
      return json(502, { error: 'The chatbot returned an unreadable reply.' })
    }

    if (!response.ok) {
      console.error('Chat provider request failed', {
        status: response.status,
        requestId: payload?.error?.request_id,
      })
      return json(502, { error: 'The chatbot could not answer right now.' })
    }

    const reply = payload?.choices?.[0]?.message?.content

    if (typeof reply !== 'string' || !reply.trim()) {
      return json(502, { error: 'The chatbot returned an empty reply.' })
    }

    return json(200, { reply: reply.trim() })
  } catch (error) {
    console.error('Chat request failed', error)
    return json(500, { error: 'Network error while contacting the chatbot.' })
  }
}

export const config = {
  path: '/api/chat',
}
