import { useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowLeft } from 'lucide-react'
import './DemoPage.css'

/* ── Toy 1: 小风扇 ── */
function Fan() {
  const [speed, setSpeed] = useState(0)
  const [on, setOn] = useState(false)
  const fanRef = useRef(null)
  const tweenRef = useRef(null)

  function toggle() {
    if (on) {
      setOn(false)
      setSpeed(0)
      if (tweenRef.current) tweenRef.current.kill()
      gsap.to(fanRef.current, { rotation: '+=0', duration: 0 })
    } else {
      setOn(true)
      setSpeed(1)
      spin(1)
    }
  }

  function spin(level) {
    if (tweenRef.current) tweenRef.current.kill()
    const duration = 1.2 - level * 0.22
    tweenRef.current = gsap.to(fanRef.current, {
      rotation: '+=360', duration, ease: 'none', repeat: -1,
      onRepeat() {
        const el = fanRef.current
        if (el) el.style.transform = el.style.transform.replace(/rotate\([^)]+\)/, 'rotate(0deg)')
      },
    })
  }

  function speedUp() {
    if (!on) return
    const next = Math.min(speed + 1, 5)
    setSpeed(next)
    spin(next)
  }

  function slowDown() {
    if (!on) return
    const next = Math.max(speed - 1, 1)
    setSpeed(next)
    spin(next)
  }

  const bladeColors = ['#6366f1', '#a78bfa', '#22d3ee', '#34d399']

  return (
    <div className="game-card toy-card">
      <h2 className="game-title">🪭 小风扇</h2>
      <p className="game-desc">打开开关，调节风速——{speed === 0 ? '静止' : speed === 5 ? '💨 最大风！' : `${'💨'.repeat(speed)}`}</p>

      <div className="fan-stand">
        <div className="fan-base" />
        <div className="fan-pole" />
        <div className="fan-head" ref={fanRef}>
          <div className="fan-center" />
          {[0, 90, 180, 270].map((angle, i) => (
            <div key={i} className="fan-blade" style={{
              transform: `rotate(${angle}deg)`,
              background: bladeColors[i],
            }} />
          ))}
        </div>
      </div>

      <div className="fan-controls">
        <button className="fan-btn power" onClick={toggle} style={{ background: on ? '#34d399' : '#6366f1' }}>
          {on ? '关' : '开'}
        </button>
        <button className="fan-btn" onClick={slowDown} disabled={!on}>− 慢一点</button>
        <span className="fan-speed">风速 {speed}/5</span>
        <button className="fan-btn" onClick={speedUp} disabled={!on}>+ 快一点</button>
      </div>
    </div>
  )
}

/* ── Toy 2: 百叶窗帘 ── */
function Blinds() {
  const [open, setOpen] = useState(0)
  const blindsRef = useRef(null)

  function setLevel(level) {
    setOpen(level)
    gsap.to('.blind-slat', {
      rotation: -90 + level * 90,
      duration: 0.6,
      ease: 'power3.inOut',
      stagger: { each: 0.03, from: 'start' },
    })
  }

  function dragStart(e) {
    e.preventDefault()
    const startY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY
    const startOpen = open

    function move(ev) {
      const y = ev.type.includes('touch') ? ev.touches[0].clientY : ev.clientY
      const delta = (startY - y) / 200
      setLevel(Math.max(0, Math.min(1, startOpen + delta)))
    }

    function up() {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', up)
    }

    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    window.addEventListener('touchmove', move)
    window.addEventListener('touchend', up)
  }

  const slats = Array.from({ length: 18 })

  return (
    <div className="game-card toy-card">
      <h2 className="game-title">🪟 百叶窗</h2>
      <p className="game-desc">上下拖拽调节窗帘开合</p>

      <div className="blinds-frame" ref={blindsRef}>
        <div className="blinds-header" />
        <div className="blinds-area">
          {/* Background scene */}
          <div className="blinds-scene">
            <div className="scene-sun" />
            <div className="scene-mountain" style={{ left: 30, height: 50 }} />
            <div className="scene-mountain" style={{ left: 120, height: 75 }} />
            <div className="scene-mountain" style={{ left: 210, height: 55 }} />
            <div className="scene-ground" />
          </div>
          {/* Slat overlay */}
          {slats.map((_, i) => (
            <div key={i} className="blind-slat" style={{
              top: `${i * 16 + 8}px`,
              width: '105%',
              height: '13px',
              transform: `rotate(${-90 + open * 90}deg)`,
              background: '#f5f5f0',
              borderRadius: '2px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
              position: 'absolute',
              left: '-2.5%',
              transformOrigin: 'left center',
              transition: 'none',
            }} />
          ))}
        </div>

        <div className="blinds-handle" onMouseDown={dragStart} onTouchStart={dragStart}>
          <div className="handle-bar" />
        </div>
      </div>
    </div>
  )
}

/* ── Toy 3: 小灯泡 ── */
function LightBulb() {
  const [brightness, setBrightness] = useState(0)
  const [colorTemp, setColorTemp] = useState(0)

  const colors = [
    { name: '暖黄', bg: '#ffb74d', glow: 'rgba(255,183,77,0.6)', shadow: '0 0 60px rgba(255,183,77,0.5)' },
    { name: '自然', bg: '#fff3e0', glow: 'rgba(255,243,224,0.5)', shadow: '0 0 60px rgba(255,243,224,0.4)' },
    { name: '冷白', bg: '#e3f2fd', glow: 'rgba(227,242,253,0.4)', shadow: '0 0 60px rgba(227,242,253,0.3)' },
  ]

  const c = colors[colorTemp]

  return (
    <div className="game-card toy-card">
      <h2 className="game-title">💡 小灯泡</h2>
      <p className="game-desc">拖动滑块调节亮度和色温</p>

      <div className="bulb-area" style={{
        background: brightness > 0
          ? `radial-gradient(circle at 50% 40%, ${c.glow}, transparent 70%)`
          : 'transparent',
      }}>
        <svg viewBox="0 0 80 110" className="bulb-svg" style={{ filter: brightness > 0 ? c.shadow : 'none' }}>
          {/* Glow */}
          {brightness > 0 && (
            <circle cx="40" cy="45" r="35" fill={c.glow} opacity={brightness * 0.6} />
          )}
          {/* Bulb glass */}
          <path d="M25 48C25 30 35 18 40 18s15 12 15 30c0 12-5 22-5 22H30s-5-10-5-22z"
            fill={brightness > 0 ? c.bg : '#2a2a35'}
            stroke="#444" strokeWidth="1.5" />
          {/* Filament */}
          <path d="M34 55l6-15 6 15" fill="none" stroke={brightness > 0 ? '#ff9800' : '#555'} strokeWidth="2"
            opacity={brightness > 0 ? Math.min(1, brightness + 0.2) : 0.5} />
          {/* Base */}
          <rect x="32" y="75" width="16" height="14" rx="3" fill="#555" />
          <rect x="34" y="88" width="12" height="4" rx="2" fill="#666" />
        </svg>
      </div>

      <div className="bulb-controls">
        <div className="bulb-row">
          <span>亮度</span>
          <input type="range" min="0" max="1" step="0.05" value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))} className="bulb-slider" />
          <span>{Math.round(brightness * 100)}%</span>
        </div>
        <div className="bulb-row">
          <span>色温</span>
          <div className="temp-btns">
            {colors.map((c, i) => (
              <button key={i} className={`temp-btn ${colorTemp === i ? 'active' : ''}`}
                onClick={() => setColorTemp(i)}
                style={{ '--c': c.bg }}>{c.name}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function DemoPage() {
  const ref = useRef(null)

  useGSAP(() => {
    gsap.from('.toy-card', {
      scrollTrigger: { trigger: '.demo-content', start: 'top 82%' },
      y: 40, opacity: 0, stagger: 0.2, duration: 0.6, ease: 'power3.out',
    })
  }, { scope: ref })

  return (
    <div className="page demo-page" ref={ref}>
      <div className="container">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> 返回首页</Link>
        <div className="demo-hero">
          <h1>趣味小玩意</h1>
        </div>

        <div className="demo-content">
          <Fan />
          <Blinds />
          <LightBulb />
        </div>
      </div>
    </div>
  )
}
