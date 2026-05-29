import { useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { ArrowLeft, Zap, Shield, BarChart3, Cpu, CheckCircle } from 'lucide-react'
import './FeaturePage.css'

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin)

const FEATURES = {
  instant: {
    title: '下单即生成密钥', icon: Zap,
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
    desc: '从下单到拿到密钥，整个过程不超过 3 秒。支付确认后 API Key 即时生成，直接呈现在页面上，复制即用。',
    points: ['支付确认后即时触发密钥生成', 'AES-256 加密算法生成唯一密钥', '密钥直接显示，支持一键复制', '同时发送到你的邮箱作为备份'],
  },
  security: {
    title: '密钥加密存储', icon: Shield,
    gradient: 'linear-gradient(135deg, #34d399, #10b981)',
    desc: '每个密钥独立沙箱隔离，采用银行级加密标准。随时在控制台查看、复制或轮换密钥，旧密钥即时失效。',
    points: ['AES-256-GCM 加密存储', '每个 Key 独立沙箱隔离', 'IP 白名单绑定', '一键轮换，旧 Key 即时失效'],
  },
  monitor: {
    title: '用量实时可见', icon: BarChart3,
    gradient: 'linear-gradient(135deg, #22d3ee, #06b6d4)',
    desc: '请求量、延迟、错误率全部图形化展示，数据秒级刷新。配额消耗到 80% 自动预警，避免服务中断。',
    points: ['请求量 / 延迟 / 错误率实时图表', '秒级数据刷新', '配额 80% 自动邮件预警', '支持按 API Key 分别统计'],
  },
  coverage: {
    title: '主流 AI & 云服务全覆盖', icon: Cpu,
    gradient: 'linear-gradient(135deg, #a78bfa, #c4b5fd)',
    desc: '从 OpenAI、Claude 到 AWS、Azure，持续上架新的 API 供应商。一个平台管理所有密钥，告别多平台切换。',
    points: ['AI: OpenAI, Claude, Gemini', '搜索: Google Search, SerpAPI', '云服务: AWS, Azure', '支付: Stripe'],
  },
}

/* ── 1. Instant Key ── */
function InstantAnimation() {
  const svgRef = useRef(null)

  useGSAP(() => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 3 })

    tl.from('#lk-body', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'power2.out' })
    tl.from('#lk-shackle', { drawSVG: '0% 0%', duration: 0.5, ease: 'power2.inOut' }, '-=0.3')
    tl.to('#lk-key', {
      motionPath: { path: '#lk-keypath', align: '#lk-keypath', alignOrigin: [0.5, 0.5] },
      duration: 1.2, ease: 'power2.inOut',
    }, '-=0.2')
    tl.to('#lk-key', { rotation: 25, transformOrigin: '80% 50%', duration: 0.4 })
    tl.to('#lk-glow', { opacity: 0.8, duration: 0.3 })
    tl.to('#lk-glow', { opacity: 0, duration: 0.5 })
    tl.from('#lk-check', { drawSVG: '0% 0%', duration: 0.6, ease: 'power2.inOut' }, '-=0.3')
    tl.from('#lk-sp1,#lk-sp2,#lk-sp3', { scale: 0, stagger: 0.1, duration: 0.4, ease: 'back.out(2)' }, '-=0.1')

    return () => tl.kill()
  }, { scope: svgRef })

  return (
    <svg ref={svgRef} viewBox="0 0 500 280" fill="none" className="feature-anim-svg">
      <defs>
        <filter id="gl1"><feGaussianBlur stdDeviation="4" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      {/* Lock body */}
      <g id="lk-body">
        <rect x="175" y="110" width="60" height="70" rx="8" fill="#14141f" stroke="#6366f1" strokeWidth="2" />
        <circle cx="205" cy="148" r="7" fill="#6366f1" />
      </g>
      {/* Lock glow */}
      <circle id="lk-glow" cx="205" cy="148" r="30" fill="#6366f1" opacity="0" filter="url(#gl1)" />
      {/* Lock shackle */}
      <path id="lk-shackle" d="M190 110v-25a15 15 0 0130 0v25" stroke="#6366f1" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Key path (invisible guide) */}
      <path id="lk-keypath" d="M60 170C100 170 130 160 150 155" fill="none" stroke="none" />
      {/* Key */}
      <g id="lk-key">
        <circle cx="65" cy="170" r="16" fill="none" stroke="#22d3ee" strokeWidth="2.5" />
        <path d="M81 175h35l5 4v4l-4 4h-5" stroke="#22d3ee" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="76" y="167" width="10" height="6" rx="2" fill="#22d3ee" opacity="0.5" />
      </g>
      {/* Checkmark */}
      <path id="lk-check" d="M185 170l12 12 22-22" stroke="#34d399" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* Sparkles */}
      <text id="lk-sp1" x="310" y="120" fontSize="18" fill="#fbbf24">✦</text>
      <text id="lk-sp2" x="330" y="150" fontSize="14" fill="#6366f1">✦</text>
      <text id="lk-sp3" x="300" y="170" fontSize="12" fill="#22d3ee">✦</text>

      {/* Decorative data lines */}
      <path d="M340 100h60M340 120h40M340 140h50M340 160h35" stroke="#2a2a40" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      <path d="M350 165h60M350 185h45M350 205h55" stroke="#2a2a40" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
    </svg>
  )
}

/* ── 2. Security ── */
function SecurityAnimation() {
  const svgRef = useRef(null)

  useGSAP(() => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 2 })

    // Shield draws
    tl.from('#sh-outline', { drawSVG: '0% 0%', duration: 1.6, ease: 'power3.inOut' })
    // Check inside shield
    tl.from('#sh-check', {
      drawSVG: '0% 0%', duration: 0.7, ease: 'power3.in',
    }, '-=0.6')
    // Hex particles orbit in
    tl.from('.sh-hex', {
      scale: 0, opacity: 0, rotation: 180,
      stagger: { each: 0.06, from: 'random' },
      duration: 0.6, ease: 'back.out(2.5)',
    }, '-=0.8')
    // Cipher chars appear with staggered fade + y bounce
    tl.from('.sh-cipher', {
      y: -20, opacity: 0, scale: 0.5,
      stagger: { each: 0.04, from: 'edges' },
      duration: 0.5, ease: 'back.out(1.7)',
    }, '-=0.5')
    // Lines around connect
    tl.from('.sh-conn', {
      drawSVG: '0% 0%', stagger: 0.1, duration: 0.8, ease: 'power2.inOut',
    }, '-=0.8')
    // Glow pulse on check
    tl.to('#sh-glow', { opacity: 0.7, duration: 0.5, ease: 'power2.out' })
    tl.to('#sh-glow', { opacity: 0, duration: 1, ease: 'power3.in' })

    return () => tl.kill()
  }, { scope: svgRef })

  return (
    <svg ref={svgRef} viewBox="0 0 520 280" fill="none" className="feature-anim-svg">
      <defs>
        <filter id="gl2"><feGaussianBlur stdDeviation="5" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      {/* Connecting lines (decorative) */}
      <line className="sh-conn" x1="260" y1="40" x2="260" y2="200" stroke="#2a2a40" strokeWidth="1" strokeDasharray="3 5" />
      <line className="sh-conn" x1="140" y1="220" x2="380" y2="220" stroke="#2a2a40" strokeWidth="1" strokeDasharray="3 5" />

      {/* Hex grid background */}
      {[120,320,180,280,220].map((x, i) => {
        const y = [60,60,190,190,120][i]
        return <path key={i} className="sh-hex" d={`M${x} ${y}l12-7 12 7-12 7-12-7z`} fill="none" stroke="#34d399" opacity="0.15" strokeWidth="1" />
      })}

      {/* Shield */}
      <path id="sh-outline" d="M260 30L170 70v75c0 65 90 105 90 105s90-40 90-105V70L260 30z"
        fill="#14141f" stroke="#34d399" strokeWidth="2.5" strokeLinejoin="round" />

      {/* Shield glow */}
      <circle id="sh-glow" cx="260" cy="145" r="90" fill="#34d399" opacity="0" filter="url(#gl2)" />

      {/* Checkmark inside shield */}
      <path id="sh-check" d="M235 155l17 18 35-35" stroke="#34d399" strokeWidth="3.5" fill="none"
        strokeLinecap="round" strokeLinejoin="round" filter="url(#gl2)" />

      {/* Floating cipher around shield */}
      {['a7','f3','c9','0d','8b','2e','4f','1a','6e','5c','b8','d1','3a','9f','e2','7c'].map((c, i) => {
        const angle = (i / 16) * Math.PI * 2 - Math.PI / 2
        const r = 110
        const cx = 260 + Math.cos(angle) * r
        const cy = 150 + Math.sin(angle) * r
        return (
          <text key={i} className="sh-cipher" x={cx} y={cy} textAnchor="middle"
            fill={['#34d399','#22d3ee','#6366f1','#a78bfa'][i % 4]}
            opacity="0.35" fontSize="10" fontFamily="monospace" fontWeight="700">{c}</text>
        )
      })}
    </svg>
  )
}

/* ── 3. Monitor ── */
function MonitorAnimation() {
  const svgRef = useRef(null)

  useGSAP(() => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 2 })

    // Frame
    tl.from('#mn-frame', { scale: 0.95, opacity: 0, duration: 0.6, ease: 'power3.out' })
    // Grid lines draw
    tl.from('.mn-grid', { drawSVG: '50% 50%', stagger: 0.04, duration: 0.4, ease: 'none' }, '-=0.2')
    // Main chart line draws
    tl.from('#mn-line', { drawSVG: '0% 0%', duration: 2, ease: 'power2.inOut' }, '-=0.2')
    // Bars grow up with elastic
    tl.from('.mn-bar', {
      scaleY: 0, transformOrigin: 'bottom',
      stagger: { each: 0.06, from: 'edges' },
      duration: 0.7, ease: 'elastic.out(1, 0.5)',
    }, '-=1.5')
    // Dot moves along path
    tl.to('#mn-dot', {
      motionPath: { path: '#mn-line', align: '#mn-line' },
      duration: 3, ease: 'none',
    }, '-=2.5')
    // Numbers tick up
    tl.from('.mn-num', {
      opacity: 0, y: 5, stagger: 0.1, duration: 0.3, ease: 'power2.out',
    }, '-=1')

    return () => tl.kill()
  }, { scope: svgRef })

  // Generate chart path data
  const points = '60,190 110,150 160,100 210,130 260,80 310,110 360,60 420,95'

  return (
    <svg ref={svgRef} viewBox="0 0 520 280" fill="none" className="feature-anim-svg">
      <defs>
        <filter id="gl3"><feGaussianBlur stdDeviation="2.5" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <linearGradient id="mn-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#22d3ee" /><stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      {/* Monitor frame */}
      <rect id="mn-frame" x="30" y="20" width="460" height="230" rx="14" fill="#14141f" stroke="#2a2a40" strokeWidth="1.5" />

      {/* Grid lines */}
      <line className="mn-grid" x1="30" y1="78" x2="490" y2="78" stroke="#1e1e2e" strokeWidth="0.5" />
      <line className="mn-grid" x1="30" y1="135" x2="490" y2="135" stroke="#1e1e2e" strokeWidth="0.5" />
      <line className="mn-grid" x1="30" y1="192" x2="490" y2="192" stroke="#1e1e2e" strokeWidth="0.5" />

      {/* Y-axis labels */}
      <text className="mn-num" x="50" y="74" fill="#5c5c76" fontSize="10">300</text>
      <text className="mn-num" x="50" y="131" fill="#5c5c76" fontSize="10">200</text>
      <text className="mn-num" x="50" y="188" fill="#5c5c76" fontSize="10">100</text>

      {/* Chart line */}
      <path id="mn-line" d={`M${points}C65,150 150,80 210,130 260,80 300,110 360,60 380,70 ${points.split(' ').pop()}`}
        fill="none" stroke="url(#mn-grad)" strokeWidth="2.5" strokeLinecap="round" />

      {/* Area fill under line */}
      <path d={`M${points.split(' ')[0]}L${points}C65,150 150,80 210,130 260,80 300,110 360,60 380,70 ${points.split(' ').pop()}V250H60Z`}
        fill="url(#mn-grad)" opacity="0.06" />

      {/* Moving dot */}
      <circle id="mn-dot" r="5" fill="#22d3ee" filter="url(#gl3)" />

      {/* Bars */}
      {[75,110,145,180,215,250,285,320,355,390,425].map((x, i) => {
        const h = [30,50,70,40,90,55,100,60,45,80,35][i]
        const colors = ['#6366f1','#a78bfa','#22d3ee','#34d399','#6366f1','#a78bfa','#22d3ee','#34d399','#6366f1','#a78bfa','#22d3ee']
        return <rect key={i} className="mn-bar" x={x} y={230 - h} width="14" height={h} rx="4" fill={colors[i]} opacity="0.45" />
      })}
    </svg>
  )
}

/* ── 4. Coverage ── */
function CoverageAnimation() {
  const svgRef = useRef(null)

  useGSAP(() => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 2 })

    // Center node appears with bounce
    tl.from('#cv-center', { scale: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'elastic.out(1, 0.5)' })
    // Outer ring pulses
    tl.from('#cv-ring1', { scale: 0, opacity: 0, duration: 0.5, ease: 'power3.out' }, '-=0.2')
    tl.from('#cv-ring2', { scale: 0, opacity: 0, duration: 0.5, ease: 'power3.out' }, '-=0.35')
    // Connection lines draw from center outward
    tl.from('.cv-line', {
      drawSVG: '0% 0%', stagger: { each: 0.06, from: 'start' },
      duration: 0.7, ease: 'power2.inOut',
    }, '-=0.3')
    // Nodes appear with stagger
    tl.from('.cv-node', {
      scale: 0, transformOrigin: '50% 50%',
      stagger: { each: 0.06, from: 'random' },
      duration: 0.5, ease: 'back.out(3)',
    }, '-=0.5')
    // Labels fade in
    tl.from('.cv-label', {
      opacity: 0, y: -4, stagger: { each: 0.05, from: 'start' },
      duration: 0.3, ease: 'power2.out',
    }, '-=0.2')
    // Center ring pulse
    tl.to('#cv-ring1', { scale: 1.3, opacity: 0, duration: 1.5, ease: 'power3.out' })
    tl.to('#cv-ring2', { scale: 1.6, opacity: 0, duration: 1.5, ease: 'power3.out' }, '-=1.3')

    return () => tl.kill()
  }, { scope: svgRef })

  const nodes = [
    { x: 260, y: 140, r: 36, color: '#6366f1', label: 'API Keys', isCenter: true },
    { x: 120, y: 55, r: 20, color: '#22d3ee', label: 'AI & ML' },
    { x: 400, y: 50, r: 20, color: '#a78bfa', label: 'Cloud' },
    { x: 75, y: 200, r: 20, color: '#34d399', label: 'Search' },
    { x: 420, y: 210, r: 20, color: '#fbbf24', label: 'Payment' },
    { x: 170, y: 235, r: 18, color: '#f87171', label: 'Data' },
    { x: 350, y: 240, r: 18, color: '#fb923c', label: 'Messaging' },
    { x: 430, y: 130, r: 16, color: '#c084fc', label: 'Storage' },
  ]

  return (
    <svg ref={svgRef} viewBox="0 0 520 280" fill="none" className="feature-anim-svg">
      <defs>
        <filter id="gl4"><feGaussianBlur stdDeviation="4" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      {/* Concentric rings around center */}
      <circle id="cv-ring1" cx="260" cy="140" r="44" fill="none" stroke="#6366f1" strokeWidth="1" opacity="0.3" />
      <circle id="cv-ring2" cx="260" cy="140" r="52" fill="none" stroke="#6366f1" strokeWidth="0.6" opacity="0.15" />

      {/* Lines from center to each node */}
      {nodes.slice(1).map((n, i) => (
        <line key={i} className="cv-line" x1="260" y1="140" x2={n.x} y2={n.y}
          stroke="#2a2a40" strokeWidth="1" strokeDasharray="4 4" />
      ))}

      {/* Nodes */}
      {nodes.map((n, i) => (
        <g key={i} className={n.isCenter ? '' : 'cv-node'}>
          <circle cx={n.x} cy={n.y} r={n.r} fill={n.color} opacity="0.1" />
          <circle cx={n.x} cy={n.y} r={n.r} fill="none" stroke={n.color} strokeWidth={n.isCenter ? 2.5 : 1.8} />
          {n.isCenter && (
            <circle cx={n.x} cy={n.y} r={n.r} fill="none" stroke={n.color} strokeWidth="0.8" opacity="0.2" filter="url(#gl4)" />
          )}
          <text className="cv-label" x={n.x} y={n.y + (n.isCenter ? 5 : 4)} textAnchor="middle"
            fill="#f1f1f5" fontSize={n.isCenter ? 13 : 10} fontWeight={n.isCenter ? 700 : 600}>
            {n.label}
          </text>
        </g>
      ))}

      {/* Decorative particles */}
      {Array.from({ length: 20 }).map((_, i) => {
        const angle = (i / 20) * Math.PI * 2
        const r = 110 + (i % 3) * 15
        const cx = 260 + Math.cos(angle) * r
        const cy = 140 + Math.sin(angle) * r
        return <circle key={i} cx={cx} cy={cy} r={1.2} fill="#6366f1" opacity={0.15 + (i % 3) * 0.08} />
      })}
    </svg>
  )
}

const ANIM_MAP = { instant: InstantAnimation, security: SecurityAnimation, monitor: MonitorAnimation, coverage: CoverageAnimation }

export default function FeaturePage() {
  const { id } = useParams()
  const ref = useRef(null)
  const feature = FEATURES[id]

  useGSAP(() => {
    gsap.from('.fd-hero > *', {
      y: 40, opacity: 0, stagger: 0.12, duration: 0.6, ease: 'power3.out',
    })
    gsap.from('.fd-card', {
      scrollTrigger: { trigger: '.fd-section', start: 'top 78%' },
      y: 50, opacity: 0, stagger: 0.2, duration: 0.7, ease: 'power3.out',
    })
  }, { scope: ref, dependencies: [id] })

  if (!feature) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: 12 }}>页面未找到</h2>
          <Link to="/" className="btn btn-primary">返回首页</Link>
        </div>
      </div>
    )
  }

  const Icon = feature.icon
  const Anim = ANIM_MAP[id]

  return (
    <div className="page feature-detail-page" ref={ref}>
      <div className="container">
        <Link to="/" className="back-link"><ArrowLeft size={16} /> 返回首页</Link>

        <div className="fd-hero">
          <div className="fd-hero-icon" style={{ background: feature.gradient }}>
            <Icon size={36} strokeWidth={1.5} />
          </div>
          <h1>{feature.title}</h1>
          <p>{feature.desc}</p>
        </div>

        <div className="fd-anim-card">
          <Anim />
        </div>

        <div className="fd-section">
          <div className="fd-grid">
            <div className="fd-card">
              <h3>核心能力</h3>
              <ul>
                {feature.points.map((p, i) => (
                  <li key={i}><CheckCircle size={14} /> {p}</li>
                ))}
              </ul>
            </div>
            <div className="fd-card">
              <h3>了解更多</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7, fontSize: '0.9rem' }}>
                每个 API 密钥都经过严格的生成流程和质量检测，
                确保你拿到的每一个 Key 都是可用、安全、高性能的。
                7×24 小时监控所有密钥的健康状态，发现异常自动处理。
              </p>
              <Link to="/products" className="btn btn-primary" style={{ marginTop: 20 }}>浏览 API 密钥</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
