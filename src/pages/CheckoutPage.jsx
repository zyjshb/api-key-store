import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrderContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { CreditCard, Shield, CheckCircle2, Copy, ArrowRight, Lock } from 'lucide-react'
import './CheckoutPage.css'

function ProcessingAnim() {
  return (
    <svg viewBox="0 0 200 60" fill="none" className="processing-svg">
      <circle cx="40" cy="30" r="18" fill="none" stroke="#6366f1" strokeWidth="2">
        <animate attributeName="stroke-dashoffset" values="113;0" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="stroke-dasharray" values="0,113;113,0" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="40" cy="30" r="4" fill="#6366f1"><animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" /></circle>
      <circle cx="80" cy="30" r="3" fill="#a78bfa" opacity="0.3"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="0.8s" begin="0s" repeatCount="indefinite" /></circle>
      <circle cx="100" cy="30" r="3" fill="#a78bfa" opacity="0.3"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="0.8s" begin="0.2s" repeatCount="indefinite" /></circle>
      <circle cx="120" cy="30" r="3" fill="#a78bfa" opacity="0.3"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="0.8s" begin="0.4s" repeatCount="indefinite" /></circle>
      <path d="M140 22l14 8-14 8" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="1.2s" repeatCount="indefinite" /></path>
      <rect x="162" y="22" width="16" height="16" rx="4" fill="#34d399" opacity="0.1" stroke="#34d399" strokeWidth="1" />
      <path d="M166 30l3 3 5-5" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="1.2s" repeatCount="indefinite" /></path>
    </svg>
  )
}

function SuccessAnim() {
  return (
    <svg viewBox="0 0 120 120" fill="none" className="success-svg">
      <circle cx="60" cy="60" r="52" fill="#34d399" opacity="0.08" />
      <circle cx="60" cy="60" r="52" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="327" strokeDashoffset="327"><animate attributeName="stroke-dashoffset" from="327" to="0" dur="0.6s" fill="freeze" /></circle>
      <circle cx="60" cy="60" r="30" fill="#34d399" opacity="0.15"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" repeatCount="indefinite" /><animate attributeName="r" values="30;35;30" dur="2s" repeatCount="indefinite" /></circle>
      <path d="M42 60l12 12 24-26" stroke="#34d399" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset="70"><animate attributeName="stroke-dashoffset" from="70" to="0" dur="0.4s" begin="0.5s" fill="freeze" /></path>
      {[8,4,12,6,10].map((d, i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={60 + Math.cos(a) * 42} cy={60 + Math.sin(a) * 42} r={d / 4} fill="#34d399" opacity="0"><animate attributeName="opacity" values="0;0.8;0" dur="1.5s" begin={`${0.8 + i * 0.15}s`} repeatCount="indefinite" /></circle> })}
    </svg>
  )
}

function CardBrands() {
  return (
    <div className="card-brands">
      {/* Visa */}
      <svg viewBox="0 0 36 12" className="brand-icon">
        <rect width="36" height="12" rx="1.5" fill="#1434cb"/>
        <text x="18" y="9.5" textAnchor="middle" fill="white" fontSize="8" fontWeight="900" fontFamily="sans-serif">VISA</text>
      </svg>
      {/* Mastercard */}
      <svg viewBox="0 0 22 14" className="brand-icon">
        <circle cx="7" cy="7" r="5.5" fill="#eb001b"/>
        <circle cx="15" cy="7" r="5.5" fill="#f79e1b" opacity="0.85"/>
      </svg>
    </div>
  )
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user } = useAuth()
  const { createOrder } = useOrders()
  const [step, setStep] = useState('confirm')
  const [generatedKeys, setGeneratedKeys] = useState([])
  const [copiedKey, setCopiedKey] = useState(null)
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242')
  const [expiry, setExpiry] = useState('12/28')
  const [cvc, setCvc] = useState('123')
  const ref = useRef(null)
  const processingRef = useRef(null)
  const doneRef = useRef(null)

  useGSAP(() => {
    if (step !== 'confirm') return
    gsap.fromTo('.checkout-title', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' })
    gsap.fromTo('.checkout-left > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.5, ease: 'power3.out' })
    gsap.fromTo('.checkout-right', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, '-=0.3')
  }, { scope: ref, dependencies: [step] })

  useGSAP(() => {
    if (step !== 'processing') return
    gsap.fromTo('.processing-content', { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'power3.out' })
  }, { scope: processingRef, dependencies: [step] })

  useGSAP(() => {
    if (step !== 'done') return
    gsap.fromTo('.success-svg', { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(2)' })
    gsap.fromTo('.checkout-done h1', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
    gsap.fromTo('.checkout-done > p', { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
    gsap.fromTo('.api-key-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.5, ease: 'power3.out' })
    gsap.fromTo('.checkout-done-actions', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
  }, { scope: doneRef, dependencies: [step] })

  if (items.length === 0 && step === 'confirm') {
    return (
      <div className="page checkout-page">
        <div className="container" style={{ textAlign: 'center', paddingTop: 120 }}>
          <h2>购物车是空的</h2>
          <Link to="/products" className="btn btn-primary mt-3">去选购</Link>
        </div>
      </div>
    )
  }

  function handlePay() {
    setStep('processing')
    setTimeout(() => {
      const { keys } = createOrder(user.id, items, total)
      setGeneratedKeys(keys)
      setStep('done')
      clearCart()
    }, 1800)
  }

  return (
    <div className="page checkout-page" ref={ref}>
      <div className="container">
        <Link to="/cart" className="checkout-back">← 返回购物车</Link>
        <h1 className="checkout-title">结算</h1>

        {step === 'confirm' && (
          <div className="checkout-grid">
            {/* ── LEFT ── */}
            <div className="checkout-left">
              {/* Order items */}
              <div className="card">
                <h3 className="co-heading">订单商品</h3>
                {items.map((item) => (
                  <div key={item.productId} className="co-item">
                    <div className="co-item-visual" style={{ background: item.gradient }}>{item.icon}</div>
                    <div className="co-item-info">
                      <span className="co-item-name">{item.name}</span>
                      <span className="co-item-meta">×{item.quantity} · {item.quota}</span>
                    </div>
                    <span className="co-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {/* Payment */}
              <div className="card">
                <h3 className="co-heading">支付方式</h3>

                <div className="co-field">
                  <label className="co-label">银行卡号</label>
                  <div className="co-input-row">
                    <input className="co-input" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} placeholder="0000 0000 0000 0000" />
                    <CardBrands />
                  </div>
                </div>

                <div className="co-row">
                  <div className="co-field">
                    <label className="co-label">有效期</label>
                    <input className="co-input" value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/YY" />
                  </div>
                  <div className="co-field">
                    <label className="co-label">安全码</label>
                    <input className="co-input" value={cvc} onChange={(e) => setCvc(e.target.value)} placeholder="CVC" maxLength={4} />
                  </div>
                </div>

                <div className="co-secure">
                  <Lock size={12} /><span>支付信息已加密传输</span>
                </div>
              </div>
            </div>

            {/* ── RIGHT ── */}
            <div className="checkout-right">
              <div className="card co-summary">
                <h3 className="co-heading">订单摘要</h3>
                <p className="co-summary-desc">
                  购买后将立即生成专属 API 密钥，可直接复制使用。所有密钥加密存储，支持随时查看和轮换。
                </p>
                <div className="co-summary-rows">
                  <div className="co-summary-row">
                    <span>商品小计</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="co-summary-row co-summary-total">
                    <span>合计</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="co-account">
                  <Shield size={13} />
                  <span>{user.email}</span>
                </div>
                <button className="co-pay-btn" onClick={handlePay}>
                  <CreditCard size={18} /> 确认支付 ${total.toFixed(2)}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="checkout-processing" ref={processingRef}>
            <div className="processing-content">
              <ProcessingAnim />
              <h2>正在处理支付</h2>
              <p>正在生成你的专属 API 密钥，请稍候...</p>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="checkout-done" ref={doneRef}>
            <SuccessAnim />
            <h1>购买成功</h1>
            <p>API 密钥已生成，请立即保存</p>
            <div className="api-keys-list">
              {generatedKeys.map((k) => (
                <div key={k.id} className="api-key-card card">
                  <div className="api-key-header">
                    <span className="api-key-product">{k.productName}</span>
                    <button className="btn btn-sm btn-ghost" onClick={() => { navigator.clipboard.writeText(k.key); setCopiedKey(k.id); setTimeout(() => setCopiedKey(null), 2000) }}>
                      {copiedKey === k.id ? <><CheckCircle2 size={13} /> 已复制</> : <><Copy size={13} /> 复制</>}
                    </button>
                  </div>
                  <code className="api-key-value">{k.key}</code>
                </div>
              ))}
            </div>
            <div className="checkout-done-actions">
              <button className="btn btn-outline" onClick={() => {
                const all = generatedKeys.map((k) => `${k.productName}: ${k.key}`).join('\n')
                navigator.clipboard.writeText(all); setCopiedKey('all'); setTimeout(() => setCopiedKey(null), 2000)
              }}>
                {copiedKey === 'all' ? <><CheckCircle2 size={16} /> 已复制全部</> : <><Copy size={16} /> 一键复制全部</>}
              </button>
              <Link to="/dashboard" className="btn btn-primary">查看我的密钥 <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
