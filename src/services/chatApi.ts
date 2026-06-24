export type ChatApiMessage = {
  sender: 'user' | 'bot'
  text: string
}

type ChatApiResponse = {
  reply?: string
  error?: string
}

export async function sendChatMessage(messages: ChatApiMessage[]) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages }),
  })

  let payload: ChatApiResponse = {}

  try {
    payload = (await response.json()) as ChatApiResponse
  } catch {
    throw new Error('The chat response could not be read.')
  }

  if (!response.ok) {
    throw new Error(payload.error || 'The chatbot is unavailable right now.')
  }

  const reply = payload.reply?.trim()

  if (!reply) {
    throw new Error('The chatbot returned an empty response.')
  }

  return reply
}
