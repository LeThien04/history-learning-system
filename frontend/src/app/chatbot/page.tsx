'use client'

import { Suspense } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { askBot } from '@/lib/api'
import { ChatMessage, ChatSource } from '@/types'
import { Send, Bot, Trash2, ChevronDown, ChevronUp, Scroll, Loader2, BookOpen, ChevronRight } from 'lucide-react'

const SUGGESTED = [
  'Cách mạng tháng Tám 1945 diễn ra như thế nào?',
  'Nguyên nhân thắng lợi của chiến dịch Điện Biên Phủ?',
  'Hiệp định Genève 1954 quy định điều gì?',
  'Chiến dịch Hồ Chí Minh kết thúc như thế nào?',
  'Vai trò của Hồ Chí Minh trong kháng chiến?',
  'Phong trào Đồng Khởi 1959–1960 là gì?',
]

export default function ChatbotPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <ChatbotContent />
    </Suspense>
  )
}

function ChatbotContent() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const params = useSearchParams()
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi là trợ lý AI chuyên về lịch sử Việt Nam giai đoạn 1945–1975. Hãy đặt câu hỏi để tôi giải đáp dựa trên tài liệu bài học.',
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!loading && !user) router.replace('/login')
  }, [user, loading, router])

  useEffect(() => {
    const q = params.get('q')
    if (q) {
      setInput(q)
      inputRef.current?.focus()
    }
  }, [params])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const q = (text || input).trim()
    if (!q || thinking) return
    setInput('')

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setThinking(true)

    try {
      const res = await askBot(q)
      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        content: res.data.answer,
        sources: res.data.sources,
        relatedLessons: res.data.relatedLessons,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botMsg])
    } catch {
      setMessages((prev) => [...prev, {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'Xin lỗi, đã xảy ra lỗi khi xử lý câu hỏi của bạn. Vui lòng thử lại.',
        timestamp: new Date(),
      }])
    } finally {
      setThinking(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi là trợ lý AI chuyên về lịch sử Việt Nam giai đoạn 1945–1975. Hãy đặt câu hỏi để tôi giải đáp dựa trên tài liệu bài học.',
      timestamp: new Date(),
    }])
  }

  if (loading || !user) return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Header */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '1px solid rgba(255, 250, 236, 0.7)' }}>
                <Bot size={16} className="text-red-900" />
              </div>
              <h1 className="font-playfair text-xl font-bold text-amber-50">AI Lịch Sử</h1>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: 'rgba(34, 197, 94, 0.22)', border: '1px solid rgba(134, 239, 172, 0.5)' }}>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                <span className="text-emerald-100">Online</span>
              </div>
            </div>
            <p className="text-amber-100/80 text-xs font-lora italic">Trả lời dựa trên tài liệu bài học · Kèm nguồn trích dẫn</p>
          </div>
          <button onClick={clearChat} className="flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-xs transition-colors px-2 py-1 rounded-md hover:bg-red-900/30">
            <Trash2 size={13} /> Xóa lịch sử
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 flex-1 w-full flex flex-col">
        <div className="flex flex-col lg:flex-row gap-6 flex-1">

          {/* Chat area */}
          <div className="flex-1 flex flex-col">
            {/* Messages */}
            <div className="flex-1 space-y-4 mb-4 overflow-y-auto max-h-[60vh] pr-1">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              {thinking && <TypingIndicator />}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="rounded-xl overflow-hidden" style={{ background: '#FFFAEC', border: '1px solid rgba(180, 83, 9, 0.3)', boxShadow: '0 2px 10px rgba(120, 53, 15, 0.06)' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Hỏi về lịch sử Việt Nam 1945–1975... (Enter để gửi)"
                rows={3}
                className="w-full px-4 pt-3 pb-2 text-stone-800 placeholder-stone-400 text-sm resize-none outline-none bg-transparent"
              />
              <div className="flex items-center justify-between px-4 pb-3">
                <p className="text-stone-500 text-xs">Shift+Enter để xuống dòng</p>
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || thinking}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg, #B91C1C, #991B1B)', color: 'white' }}
                >
                  {thinking ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  Gửi
                </button>
              </div>
            </div>
          </div>

          {/* Suggested questions */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="dark-card rounded-xl p-4">
              <p className="font-playfair text-red-900 text-sm font-semibold mb-3 flex items-center gap-2">
                <span className="text-amber-700">★</span> Gợi ý câu hỏi
              </p>
              <div className="space-y-2">
                {SUGGESTED.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    disabled={thinking}
                    className="w-full text-left text-xs text-stone-700 px-3 py-2.5 rounded-lg hover:text-red-800 hover:bg-amber-50 transition-colors disabled:opacity-50"
                    style={{ background: 'rgba(245, 230, 200, 0.5)', border: '1px solid rgba(180, 83, 9, 0.2)' }}
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </div>

            <div className="dark-card rounded-xl p-4 mt-4">
              <p className="font-playfair text-red-900 text-sm font-semibold mb-2 flex items-center gap-2">
                <Scroll size={14} className="text-amber-700" /> Lưu ý
              </p>
              <ul className="space-y-1.5 text-xs text-stone-600">
                <li>• Câu trả lời dựa trên tài liệu bài học</li>
                <li>• Nguồn trích dẫn được hiển thị</li>
                <li>• Đặt câu hỏi bằng tiếng Việt</li>
                <li>• Câu hỏi cụ thể → trả lời chính xác hơn</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const [showSources, setShowSources] = useState(false)
  const isUser = msg.role === 'user'
  const time = msg.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
  const sources = msg.sources ?? []
  const relatedLessons = msg.relatedLessons ?? []

  // Group sources by lesson to avoid repeating the same title
  const byLesson = sources.reduce<Record<string, ChatSource[]>>((acc, src) => {
    const key = src.lessonTitle || `Bài ${src.lessonId}`
    acc[key] = [...(acc[key] ?? []), src]
    return acc
  }, {})

  return (
    <div className={`flex gap-3 animate-in ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold ${isUser ? 'text-amber-50' : ''}`}
        style={isUser
          ? { background: 'linear-gradient(135deg, #B91C1C, #7F1D1D)', border: '1px solid rgba(252, 211, 77, 0.45)' }
          : { background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '1px solid rgba(120, 53, 15, 0.35)' }}
      >
        {isUser ? msg.content[0]?.toUpperCase() || 'U' : <Bot size={14} className="text-red-900" />}
      </div>

      <div className={`max-w-[82%] space-y-1.5 ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={isUser ? 'chat-user px-4 py-3 text-sm' : 'chat-bot px-4 py-3 text-sm'}>
          <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
        </div>

        {/* Sources */}
        {!isUser && sources.length > 0 && (
          <div className="w-full">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1.5 text-amber-800 hover:text-red-800 text-xs transition-colors font-semibold px-1"
            >
              <Scroll size={11} />
              {sources.length} đoạn nguồn từ {Object.keys(byLesson).length} bài học
              {showSources ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
            </button>

            {showSources && (
              <div className="mt-2 space-y-3">
                {Object.entries(byLesson).map(([lessonTitle, chunks]) => (
                  <div
                    key={lessonTitle}
                    className="rounded-xl overflow-hidden"
                    style={{ border: '1px solid rgba(180,83,9,0.22)' }}
                  >
                    {/* Lesson header */}
                    <div
                      className="flex items-center gap-2 px-3 py-2"
                      style={{ background: 'linear-gradient(135deg, rgba(127,29,29,0.08), rgba(180,83,9,0.06))' }}
                    >
                      <BookOpen size={12} className="text-red-800 flex-shrink-0" />
                      <p className="text-xs font-semibold text-red-900 truncate">{lessonTitle}</p>
                      <span className="ml-auto text-xs text-stone-400 flex-shrink-0">{chunks.length} đoạn</span>
                    </div>
                    {/* Chunks */}
                    <div className="divide-y" style={{ borderColor: 'rgba(180,83,9,0.1)' }}>
                      {chunks.map((src, idx) => (
                        <div key={idx} className="px-3 py-2.5" style={{ background: '#FFFAEC' }}>
                          <p className="text-[11px] font-semibold text-amber-700 mb-1">Đoạn #{src.chunkIndex + 1}</p>
                          <p className="text-xs text-stone-600 font-lora italic leading-relaxed line-clamp-4">{src.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Related lessons */}
        {!isUser && relatedLessons.length > 0 && (
          <div className="w-full">
            <p className="flex items-center gap-1.5 text-amber-800 text-xs font-semibold px-1 mb-1.5">
              <BookOpen size={11} /> Bài học liên quan
            </p>
            <div className="space-y-1.5">
              {relatedLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-opacity hover:opacity-80"
                  style={{ background: 'rgba(185,28,28,0.07)', border: '1px solid rgba(185,28,28,0.2)', color: '#7F1D1D' }}
                >
                  <BookOpen size={11} className="flex-shrink-0 text-red-700" />
                  <span className="truncate flex-1">{lesson.title}</span>
                  <ChevronRight size={11} className="flex-shrink-0 text-red-400" />
                </Link>
              ))}
            </div>
          </div>
        )}

        <span className="text-stone-400 text-xs px-1">{time}</span>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FCD34D, #D97706)', border: '1px solid rgba(120, 53, 15, 0.35)' }}>
        <Bot size={14} className="text-red-900" />
      </div>
      <div className="chat-bot px-4 py-3 flex items-center gap-1">
        {[0, 150, 300].map((delay) => (
          <div key={delay} className="w-2 h-2 rounded-full bg-amber-700 animate-bounce" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </div>
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#FBF4E2' }}>
      <div className="text-center">
        <div className="text-5xl animate-pulse mb-4 text-red-700">★</div>
        <p className="text-red-900 font-playfair">Đang tải...</p>
      </div>
    </div>
  )
}
