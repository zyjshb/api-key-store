import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAuth } from '../context/AuthContext'
import HeroIllustration from '../components/HeroIllustration'
import { ArrowRight, Sparkles, Zap, Shield, BarChart3, Cpu } from 'lucide-react'
import './HomePage.css'

gsap.registerPlugin(ScrollTrigger)

function ParticleCanvas() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId, w, h
    const resize = () => {
      w = canvas.width = canvas.offsetWidth * (window.devicePixelRatio || 1)
      h = canvas.height = canvas.offsetHeight * (window.devicePixelRatio || 1)
    }
    resize()
    window.addEventListener('resize', resize)
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.2 + 0.4, alpha: Math.random() * 0.3 + 0.08,
    }))
    ;(function animate() {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`; ctx.fill()
      }
      animId = requestAnimationFrame(animate)
    })()
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvasRef} className="particle-canvas" />
}

function StepArrow() {
  return (
    <svg width="100" height="80" viewBox="0 0 100 80" fill="none" className="step-arrow-svg">
      {/* Animated dash line */}
      <path d="M0 40h65" stroke="#2a2a40" strokeWidth="1.5" strokeDasharray="5 4">
        <animate attributeName="stroke-dashoffset" values="9;0" dur="0.6s" repeatCount="indefinite" />
      </path>
      {/* Outer pulsing ring */}
      <circle cx="78" cy="40" r="8" fill="none" stroke="#6366f1" strokeWidth="1" opacity="0.3">
        <animate attributeName="r" values="6;12;6" dur="1.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.3;0;0.3" dur="1.6s" repeatCount="indefinite" />
      </circle>
      {/* Core dot */}
      <circle cx="78" cy="40" r="3" fill="#6366f1">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="1.2s" repeatCount="indefinite" />
      </circle>
      {/* Arrow head */}
      <path d="M88 36l8 4-8 4" stroke="#6366f1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
      </path>
    </svg>
  )
}

function StepCard({ num, icon: Icon, title, desc, gradient }) {
  return (
    <div className="step-card">
      {/* Animated ring behind icon */}
      <div className="step-icon-area">
        <svg className="step-ring" viewBox="0 0 100 100" width="100" height="100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(99,102,241,0.12)" strokeWidth="1.5"
            strokeDasharray="8 6">
            <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="20s" repeatCount="indefinite" />
          </circle>
          <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(167,139,250,0.08)" strokeWidth="1"
            strokeDasharray="4 8">
            <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="15s" repeatCount="indefinite" />
          </circle>
        </svg>
        <div className="step-icon-wrap" style={{ background: gradient }}>
          <Icon size={28} strokeWidth={1.5} />
        </div>
      </div>
      <div className="step-num">{num}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const heroRef = useRef(null)
  const ctaRef = useRef(null)

  useGSAP(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    tl.from('.hero-badge', { y: 40, opacity: 0, duration: 0.7 })
      .from('.hero-title', { y: 60, opacity: 0, duration: 0.9 }, '-=0.4')
      .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.6 }, '-=0.5')
      .from('.hero-actions .btn', { y: 30, opacity: 0, stagger: 0.12, duration: 0.6 }, '-=0.3')
      .from('.hero-visual', { scale: 0.9, opacity: 0, duration: 1, ease: 'power3.out' }, '-=1')
  }, { scope: heroRef })

  useGSAP(() => {
    gsap.from('.fb-card', {
      scrollTrigger: { trigger: '.features-area', start: 'top 72%' },
      y: 60, opacity: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out',
    })
  })

  useGSAP(() => {
    gsap.from('.step-card', {
      scrollTrigger: { trigger: '.steps-area', start: 'top 75%' },
      y: 50, opacity: 0, stagger: 0.2, duration: 0.7, ease: 'power3.out',
    })
  })

  return (
    <div className="home-page">
      {/* ─── Hero ─── */}
      <section className="hero" ref={heroRef}>
        <ParticleCanvas />
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="container hero-content">
          <div className="hero-grid">
            <div className="hero-text">
              <div className="hero-badge">
                <span className="badge badge-primary"><Sparkles size={12} /> 已服务 10,000+ 开发者</span>
              </div>
              <h1 className="hero-title">API 密钥<br /><span className="gradient-text">即买即用</span></h1>
              <p className="hero-subtitle">OpenAI、Claude、Gemini、AWS……热门 API 一站采购。不用翻文档找入口，挑好直接下单，密钥秒到。</p>
              <div className="hero-actions">
                <Link to="/products" className="btn btn-primary btn-lg">浏览全部 <ArrowRight size={18} /></Link>
                {user ? <Link to="/dashboard" className="btn btn-outline btn-lg">控制台</Link> : <Link to="/register" className="btn btn-outline btn-lg">免费注册</Link>}
              </div>
            </div>
            <div className="hero-visual"><HeroIllustration /></div>
          </div>
        </div>
      </section>

      {/* ─── 为什么选择我们 ─── */}
      <section className="section features-area">
        <div className="container">
          <h2 className="area-heading">不用折腾，<span className="gradient-text">买完就能用</span></h2>
          <div className="features-grid-v2">
            {[
              { id: 'instant', icon: Zap, title: '下单即生成密钥', desc: '不需要审核，不需要等邮件。支付完成，API Key 直接显示在页面上，复制就能用。', grad: 'linear-gradient(135deg, #6366f1, #818cf8)' },
              { id: 'security', icon: Shield, title: '密钥加密存储', desc: 'AES-256 加密，每个 Key 独立沙箱隔离。随时在控制台查看、复制、轮换密钥。', grad: 'linear-gradient(135deg, #34d399, #10b981)' },
              { id: 'monitor', icon: BarChart3, title: '用量实时可见', desc: '请求量、延迟、错误率全部图形化展示。配额快用完时自动提醒，不会意外停服。', grad: 'linear-gradient(135deg, #22d3ee, #06b6d4)' },
              { id: 'coverage', icon: Cpu, title: '主流 AI & 云服务全覆盖', desc: 'OpenAI、Claude、Gemini、AWS、Azure、Stripe……持续上架新供应商。', grad: 'linear-gradient(135deg, #a78bfa, #c4b5fd)' },
            ].map((f, i) => (
              <Link to={`/feature/${f.id}`} key={`fb-${i}`} className="fb-card">
                <div className="fb-icon" style={{ background: f.grad }}><f.icon size={26} strokeWidth={1.8} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 三步搞定 ─── */}
      <section className="section steps-area">
        <div className="container">
          <h2 className="area-heading">三步<span className="gradient-text">搞定</span></h2>
          <div className="steps-row">
            <StepCard num="01" icon={Sparkles} title="挑选 API" desc="浏览商店，找到你需要的 API 密钥。AI、搜索、云服务……分门别类，一目了然。" gradient="linear-gradient(135deg, #6366f1, #818cf8)" />
            <div className="step-divider"><StepArrow /></div>
            <StepCard num="02" icon={Zap} title="一键购买" desc="选好直接下单。不需要审核，不需要等邮件。支付完成，密钥即刻生成。" gradient="linear-gradient(135deg, #a78bfa, #c4b5fd)" />
            <div className="step-divider"><StepArrow /></div>
            <StepCard num="03" icon={BarChart3} title="接入监控" desc="复制密钥接入你的项目。控制台实时查看用量、延迟和配额消耗。" gradient="linear-gradient(135deg, #22d3ee, #06b6d4)" />
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="section cta-section" ref={ctaRef}>
        <div className="container">
          <div className="cta-content">
            <div className="cta-orb cta-orb-1" />
            <h2>{user ? '欢迎回来，' + user.name : '一分钟注册，马上能用'}</h2>
            <p>{user ? '前往控制台管理你的 API 密钥与用量。' : '没有复杂的审核流程，注册即用。'}</p>
            <div className="cta-actions">
              {user ? <Link to="/dashboard" className="btn btn-primary btn-lg">进入控制台 <ArrowRight size={18} /></Link> : <Link to="/register" className="btn btn-primary btn-lg">免费注册 <ArrowRight size={18} /></Link>}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
