import { useEffect, useRef } from 'react'

// A perspective projection gives the nearby stars more parallax than distant ones.
// Only the sky is painted. The portrait and text sit in front on their own layers.
export default function Starfield({ moving }: { moving: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let seed = 415
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const stars = Array.from({ length: 420 }, () => ({
      x: random() * 1.4 - 0.7,
      y: random() * 1.1 - 0.55,
      z: 0.52 + random() * 1.15,
      phase: random() * Math.PI * 2,
      warm: random() < 0.17,
      size: 0.32 + random() * 0.61,
    }))
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      elapsed = 0
    let x = 0,
      y = 0,
      destX = 0,
      destY = 0,
      visible = false
    function paint() {
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)
      const count = Math.min(stars.length, Math.round((width * height) / 1890))
      for (let i = 0; i < count; i++) {
        const s = stars[i]
        const depth = s.z + 0.09 * Math.sin(elapsed * 0.21 + s.phase)
        const px = width / 2 + (s.x * width + x * 21 + 16 * Math.cos(elapsed * 0.23 + s.phase)) / depth
        const py =
          height * 0.41 + (s.y * height + y * 16 + 17 * Math.sin(elapsed * 0.19 + s.phase)) / depth
        if (px < 0 || py < 0 || px > width || py > height) continue
        const size = s.size / depth
        const tint = s.warm ? '#ffb779' : '#c0e4ff'
        const strength = (0.65 + 0.3 * Math.sin(elapsed * 1.15 + s.phase)) * Math.min(1, size + 0.15)
        if (size > 1.05) {
          const glow = ctx.createRadialGradient(px, py, 0, px, py, size * 5)
          glow.addColorStop(0, tint)
          glow.addColorStop(1, tint + '00')
          ctx.globalAlpha = strength * 0.36
          ctx.fillStyle = glow
          ctx.fillRect(px - size * 5, py - size * 5, size * 10, size * 10)
        }
        ctx.fillStyle = tint
        ctx.globalAlpha = strength
        ctx.beginPath()
        ctx.arc(px, py, Math.max(0.48, size), 0, 2 * Math.PI)
        ctx.fill()
      }
    }
    function tick(now: number) {
      if (now - last >= 32) {
        elapsed += Math.min(60, now - last) / 1000
        last = now
        x += (destX - x) * 0.085
        y += (destY - y) * 0.085
        paint()
      }
      frame = requestAnimationFrame(tick)
    }
    const resize = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio)
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      paint()
    })
    const schedule = () => {
      cancelAnimationFrame(frame)
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    const observe = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    function pointer(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      destX = (event.clientX / innerWidth) * 2 - 1
      destY = (event.clientY / innerHeight) * 2 - 1
    }
    resize.observe(canvas)
    observe.observe(canvas)
    if (moving) window.addEventListener('pointermove', pointer)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observe.disconnect()
      document.removeEventListener('visibilitychange', schedule)
      window.removeEventListener('pointermove', pointer)
    }
  }, [moving])
  return <canvas className="stars" ref={ref} aria-hidden="true" />
}
