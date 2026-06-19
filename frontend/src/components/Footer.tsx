export default function Footer() {
  return (
    <footer className="mt-auto py-8 text-center" style={{ background: 'linear-gradient(to bottom, transparent, rgba(245, 230, 200, 0.6))', borderTop: '1px solid rgba(180, 83, 9, 0.3)' }}>
      <div className="flex items-center justify-center gap-3 mb-2">
        <div className="h-px w-16" style={{ background: 'linear-gradient(to right, transparent, #B45309)' }} />
        <span className="text-amber-700 text-xl">★</span>
        <div className="h-px w-16" style={{ background: 'linear-gradient(to left, transparent, #B45309)' }} />
      </div>
      <p className="font-playfair text-red-900 text-sm font-semibold">Lịch Sử Việt Nam · 1945–1975</p>
      <p className="text-amber-800/70 text-xs mt-1 italic font-lora">Học để nhớ, nhớ để hiểu, hiểu để sống xứng đáng</p>
    </footer>
  )
}
