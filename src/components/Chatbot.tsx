import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Loader2, MessageCircle, Send, X } from 'lucide-react'
import { sendChatMessage, type ChatApiMessage } from '../services/chatApi'

type ChatMessage = ChatApiMessage & {
  id: string
  timestamp: Date
}

const initialMessages: ChatMessage[] = [
  {
    id: 'welcome',
    sender: 'bot',
    text: 'Hi, I am the OmniCore chatbot. Tell me your queries about websites, POS systems, ERP, school systems, AI integration, or your next software project.',
    timestamp: new Date(),
  },
]

const quickPrompts = ['I need a website', 'Tell me about POS systems', 'How can AI help my business?']

const formatTime = (timestamp: Date) =>
  new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(timestamp)

const makeMessage = (sender: ChatMessage['sender'], text: string): ChatMessage => ({
  id: `${sender}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  sender,
  text,
  timestamp: new Date(),
})

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messageEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isTyping, isOpen])

  const submitMessage = async (text: string) => {
    const trimmedText = text.trim()

    if (!trimmedText || isTyping) {
      return
    }

    const userMessage = makeMessage('user', trimmedText)
    const nextMessages = [...messages, userMessage]

    setMessages(nextMessages)
    setInputValue('')
    setIsTyping(true)

    try {
      const reply = await sendChatMessage(
        nextMessages.map(({ sender, text }) => ({
          sender,
          text,
        })),
      )

      setMessages((currentMessages) => [...currentMessages, makeMessage('bot', reply)])
    } catch (error) {
      const fallbackText = error instanceof Error ? error.message : 'Something went wrong. Please try again.'
      setMessages((currentMessages) => [
        ...currentMessages,
        makeMessage('bot', `${fallbackText} You can also contact OmniCore directly from the contact section.`),
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submitMessage(inputValue)
  }

  return (
    <div className="fixed bottom-5 right-4 z-[90] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {isOpen ? (
          <motion.section
            key="chat-window"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 flex h-[min(640px,calc(100vh-7.5rem))] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-[1.7rem] border border-white/12 bg-[radial-gradient(circle_at_18%_0%,rgba(56,189,248,0.18),transparent_32%),radial-gradient(circle_at_82%_8%,rgba(168,85,247,0.16),transparent_28%),linear-gradient(180deg,rgba(15,23,42,0.98),rgba(3,7,18,0.98))] text-white shadow-[0_28px_90px_rgba(2,6,23,0.44)] backdrop-blur-2xl"
            aria-label="OmniCore chatbot"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                  <Bot size={21} />
                </div>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight text-white">OmniCore Assistant</p>
                  <p className="mt-0.5 text-xs text-slate-400">Project guidance in real time</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition duration-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                aria-label="Close chat"
              >
                <X size={17} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 [scrollbar-color:rgba(148,163,184,0.4)_transparent] [scrollbar-width:thin]">
              <div className="grid gap-3">
                {messages.map((message) => {
                  const isUser = message.sender === 'user'

                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm leading-6 ${
                          isUser
                            ? 'rounded-br-md bg-gradient-to-br from-brand-500 to-sky-500 text-white shadow-[0_14px_34px_rgba(59,130,246,0.24)]'
                            : 'rounded-bl-md border border-white/10 bg-white/[0.06] text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                        }`}
                      >
                        <p>{message.text}</p>
                        <p className={`mt-2 text-[10px] ${isUser ? 'text-sky-100/80' : 'text-slate-500'}`}>{formatTime(message.timestamp)}</p>
                      </div>
                    </motion.div>
                  )
                })}

                {isTyping ? (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-3xl rounded-bl-md border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-slate-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                      <span className="h-2 w-2 animate-pulse rounded-full bg-sky-300 [animation-delay:120ms]" />
                      <span className="h-2 w-2 animate-pulse rounded-full bg-violet-300 [animation-delay:240ms]" />
                      <span className="ml-1">OmniCore is typing</span>
                    </div>
                  </motion.div>
                ) : null}
                <div ref={messageEndRef} />
              </div>
            </div>

            <div className="border-t border-white/10 bg-slate-950/72 p-4">
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void submitMessage(prompt)}
                    disabled={isTyping}
                    className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300 transition duration-200 hover:border-cyan-300/30 hover:bg-cyan-300/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="flex items-end gap-2">
                <label className="sr-only" htmlFor="chatbot-message">
                  Ask OmniCore a question
                </label>
                <textarea
                  id="chatbot-message"
                  value={inputValue}
                  onChange={(event) => setInputValue(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      void submitMessage(inputValue)
                    }
                  }}
                  rows={1}
                  placeholder="Tell us what you want to build..."
                  className="max-h-28 min-h-12 flex-1 resize-none rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm leading-6 text-white outline-none transition duration-200 placeholder:text-slate-500 focus:border-cyan-300/40 focus:bg-white/[0.08] focus:ring-4 focus:ring-cyan-300/10"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-slate-950 shadow-[0_14px_32px_rgba(255,255,255,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
                  aria-label="Send message"
                >
                  {isTyping ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </form>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        whileTap={{ scale: 0.96 }}
        className="group ml-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-[linear-gradient(135deg,#0f172a,#1e3a8a_52%,#0891b2)] text-white shadow-[0_20px_48px_rgba(15,23,42,0.34)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_58px_rgba(14,165,233,0.34)]"
        aria-label={isOpen ? 'Close OmniCore chat' : 'Open OmniCore chat'}
        aria-expanded={isOpen}
      >
        <span className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-mist bg-cyan-300" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isOpen ? 'close' : 'open'}
            initial={{ opacity: 0, rotate: -24, scale: 0.78 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 24, scale: 0.78 }}
            transition={{ duration: 0.18 }}
          >
            {isOpen ? <X size={25} /> : <MessageCircle size={25} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
