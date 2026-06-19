'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { fetchAdminTopics, fetchLesson, createAdminLesson, updateAdminLesson, uploadAdminFile } from '@/lib/api'
import { Topic } from '@/types'
import { ArrowLeft, Save, AlertCircle, CheckCircle, Upload, Link as LinkIcon, Image as ImageIcon, Film } from 'lucide-react'

interface LessonForm {
  title: string
  slug: string
  topicId: string
  content: string
  summary: string
  linkImages: string
  linkVideos: string
  period: string
  year: string
  readingTime: string
  xpReward: string
  orderIndex: string
}

const EMPTY_FORM: LessonForm = {
  title: '',
  slug: '',
  topicId: '',
  content: '',
  summary: '',
  linkImages: '',
  linkVideos: '',
  period: '1945-1954',
  year: '',
  readingTime: '10',
  xpReward: '10',
  orderIndex: '0',
}

const linesToArray = (value: string) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
const arrayToLines = (value?: string[]) => (Array.isArray(value) ? value.join('\n') : '')

export default function AdminLessonEditPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const isNew = id === 'new'

  const [form, setForm] = useState<LessonForm>(EMPTY_FORM)
  const [topics, setTopics] = useState<Topic[]>([])
  const [fetching, setFetching] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace('/login')
      else if (user.role !== 'admin') router.replace('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user?.role === 'admin') {
      const promises: Promise<unknown>[] = [fetchAdminTopics()]
      if (!isNew) promises.push(fetchLesson(id))

      Promise.all(promises)
        .then(([tRes, lRes]) => {
          setTopics((tRes as { data: Topic[] }).data)
          if (!isNew && lRes) {
            const l = (lRes as { data: LessonForm & { id: number; readingTime: number; xpReward: number; orderIndex: number; year: number; topicId: number; linkImages?: string[]; linkVideos?: string[] } }).data
            setForm({
              title: l.title || '',
              slug: l.slug || '',
              topicId: String(l.topicId || ''),
              content: l.content || '',
              summary: l.summary || '',
              linkImages: arrayToLines(l.linkImages),
              linkVideos: arrayToLines(l.linkVideos),
              period: l.period || '1945-1954',
              year: String(l.year || ''),
              readingTime: String(l.readingTime || '10'),
              xpReward: String(l.xpReward ?? '10'),
              orderIndex: String(l.orderIndex || '0'),
            })
          }
        })
        .finally(() => setFetching(false))
    }
  }, [user, id, isNew])

  const set = (k: keyof LessonForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value })

  const appendMediaUrls = (key: 'linkImages' | 'linkVideos', urls: string[]) => {
    setForm((prev) => {
      const current = linesToArray(prev[key])
      return { ...prev, [key]: [...current, ...urls].join('\n') }
    })
  }

  const handleUpload = async (kind: 'image' | 'video', files: FileList | null) => {
    if (!files?.length) return
    const setUploading = kind === 'image' ? setUploadingImage : setUploadingVideo
    setUploading(true)
    setError('')
    try {
      const urls: string[] = []
      for (const file of Array.from(files)) {
        if (kind === 'image' && !file.type.startsWith('image/')) throw new Error('Vui lòng chọn file hình ảnh')
        if (kind === 'video' && !file.type.startsWith('video/')) throw new Error('Vui lòng chọn file video')
        const res = await uploadAdminFile(file)
        urls.push(res.data.url)
      }
      appendMediaUrls(kind === 'image' ? 'linkImages' : 'linkVideos', urls)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } }; message?: string })?.response?.data?.message
      setError(msg || (err as { message?: string })?.message || 'Upload file thất bại')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.title || !form.slug || !form.content || !form.year) return setError('Vui lòng điền đầy đủ thông tin bắt buộc')

    setSaving(true)
    const linkImages = linesToArray(form.linkImages)
    const payload = {
      ...form,
      topicId: form.topicId ? Number(form.topicId) : undefined,
      year: Number(form.year),
      readingTime: Number(form.readingTime),
      xpReward: Number(form.xpReward),
      orderIndex: Number(form.orderIndex),
      linkImages,
      linkVideos: linesToArray(form.linkVideos),
      thumbnailUrl: linkImages[0] || undefined,
    }
    try {
      if (isNew) {
        await createAdminLesson(payload)
        setSuccess('Tạo bài học thành công!')
        setTimeout(() => router.push('/admin/lessons'), 1500)
      } else {
        await updateAdminLesson(id, payload)
        setSuccess('Cập nhật thành công!')
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message
      setError(Array.isArray(msg) ? msg.join(', ') : msg || 'Có lỗi xảy ra')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !user || user.role !== 'admin' || fetching) return <LoadingScreen />

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-4xl mx-auto px-4 py-6">
          <Link href="/admin/lessons" className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-3 transition-colors">
            <ArrowLeft size={14} /> Quay lại danh sách
          </Link>
          <h1 className="font-playfair text-2xl font-bold text-amber-50">{isNew ? 'Thêm bài học mới' : 'Chỉnh sửa bài học'}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 flex-1 w-full">
        <form onSubmit={handleSave} className="space-y-6">
          {error && (
            <div className="alert-error flex items-start gap-2 p-4 rounded-xl text-sm">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" /> {error}
            </div>
          )}
          {success && (
            <div className="alert-success flex items-center gap-2 p-4 rounded-xl text-sm">
              <CheckCircle size={16} /> {success}
            </div>
          )}

          {/* Basic info */}
          <div className="dark-card rounded-xl p-6 space-y-5">
            <h2 className="font-playfair text-red-900 font-bold text-lg border-b pb-3" style={{ borderColor: 'rgba(180, 83, 9, 0.25)' }}>
              Thông tin cơ bản
            </h2>

            <FormField label="Tiêu đề bài học *" required>
              <input type="text" value={form.title} onChange={set('title')} placeholder="Ví dụ: Chiến dịch Điện Biên Phủ 1954" required className="input-hist" />
            </FormField>

            <FormField label="Slug *" required>
              <input type="text" value={form.slug} onChange={set('slug')} placeholder="chien-dich-dien-bien-phu-1954" required className="input-hist" />
            </FormField>

            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Giai đoạn *">
                <select value={form.period} onChange={set('period')} className="input-hist">
                  <option value="1945-1954">1945–1954 (Kháng chiến chống Pháp)</option>
                  <option value="1954-1975">1954–1975 (Kháng chiến chống Mỹ)</option>
                </select>
              </FormField>
              <FormField label="Năm *">
                <input type="number" value={form.year} onChange={set('year')} placeholder="1954" min="1945" max="1975" required className="input-hist" />
              </FormField>
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <FormField label="Chủ đề">
                <select value={form.topicId} onChange={set('topicId')} className="input-hist">
                  <option value="">-- Chọn chủ đề --</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Thời gian đọc (phút)">
                <input type="number" value={form.readingTime} onChange={set('readingTime')} min="1" max="60" className="input-hist" />
              </FormField>
              <FormField label="XP thưởng">
                <input type="number" value={form.xpReward} onChange={set('xpReward')} min="0" max="10000" className="input-hist" />
              </FormField>
              <FormField label="Thứ tự">
                <input type="number" value={form.orderIndex} onChange={set('orderIndex')} min="0" className="input-hist" />
              </FormField>
            </div>

            <FormField label="Tóm tắt">
              <textarea value={form.summary} onChange={set('summary')} rows={3} placeholder="Tóm tắt ngắn gọn về sự kiện lịch sử..." className="input-hist" />
            </FormField>
          </div>

          {/* Media */}
          <div className="dark-card rounded-xl p-6 space-y-5">
            <h2 className="font-playfair text-red-900 font-bold text-lg border-b pb-3" style={{ borderColor: 'rgba(180, 83, 9, 0.25)' }}>
              Tư liệu hình ảnh và video
            </h2>

            <FormField label="Hình ảnh minh họa">
              <MediaInputActions accept="image/*" uploading={uploadingImage} icon={<ImageIcon size={14} />} onFiles={(files) => handleUpload('image', files)} />
              <textarea value={form.linkImages} onChange={set('linkImages')} rows={6} placeholder={'https://...\nhttps://...'} className="input-hist font-mono text-xs" />
            </FormField>

            {linesToArray(form.linkImages).length > 0 && (
              <div className="grid sm:grid-cols-3 gap-3">
                {linesToArray(form.linkImages)
                  .slice(0, 6)
                  .map((url, index) => (
                    <div key={`${url}-${index}`} className="aspect-video rounded-lg overflow-hidden border border-amber-200 bg-amber-50">
                      <img src={url} alt={`Ảnh minh họa ${index + 1}`} className="h-full w-full object-cover" />
                    </div>
                  ))}
              </div>
            )}

            <FormField label="Video tư liệu">
              <MediaInputActions accept="video/*" uploading={uploadingVideo} icon={<Film size={14} />} onFiles={(files) => handleUpload('video', files)} />
              <textarea value={form.linkVideos} onChange={set('linkVideos')} rows={5} placeholder={'https://www.youtube.com/...\nhttps://...'} className="input-hist font-mono text-xs" />
            </FormField>
            <p className="text-stone-500 text-xs">Có thể upload file lên server hoặc dán link trực tiếp. Mỗi dòng là một URL. Ảnh đầu tiên sẽ được dùng làm ảnh đại diện bài học.</p>
          </div>

          {/* Content */}
          <div className="dark-card rounded-xl p-6">
            <h2 className="font-playfair text-red-900 font-bold text-lg border-b pb-3 mb-5" style={{ borderColor: 'rgba(180, 83, 9, 0.25)' }}>
              Nội dung bài học *
            </h2>
            <FormField label="Nội dung (hỗ trợ Markdown)">
              <textarea value={form.content} onChange={set('content')} rows={20} required placeholder={'## Bối cảnh\n\nNội dung bài học...\n\n## Diễn biến\n\n...\n\n## Kết quả và ý nghĩa\n\n...'} className="input-hist font-mono text-xs" style={{ lineHeight: '1.6' }} />
            </FormField>
            <p className="text-stone-500 text-xs mt-2">Dùng ## để tạo tiêu đề, **text** để in đậm. Mỗi đoạn cách nhau bởi dòng trống.</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 justify-end">
            <Link href="/admin/lessons">
              <button type="button" className="btn-outline text-sm">
                Hủy
              </button>
            </Link>
            <button type="submit" disabled={saving} className="btn-gold flex items-center gap-2 text-sm disabled:opacity-60">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
              {saving ? 'Đang lưu...' : isNew ? 'Tạo bài học' : 'Lưu thay đổi'}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  )
}

function MediaInputActions({ accept, uploading, icon, onFiles }: { accept: string; uploading: boolean; icon: React.ReactNode; onFiles: (files: FileList | null) => void }) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-amber-300 bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-200">
        {uploading ? <span className="h-3.5 w-3.5 rounded-full border-2 border-amber-700/30 border-t-amber-800 animate-spin" /> : <Upload size={14} />}
        {uploading ? 'Đang upload...' : 'Upload file'}
        <input
          type="file"
          accept={accept}
          multiple
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            onFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </label>
      <span className="inline-flex items-center gap-1 text-xs text-stone-500">
        {icon} hoặc <LinkIcon size={13} /> dán link vào ô bên dưới
      </span>
    </div>
  )
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-amber-800 text-xs font-semibold mb-1.5 uppercase tracking-wide">
        {label}
        {required && <span className="text-red-700 ml-0.5">*</span>}
      </label>
      {children}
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
