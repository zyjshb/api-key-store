import { useRef, useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { api } from '../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowLeft, ArrowRight, ShoppingCart, Zap, Shield, Clock, CheckCircle, Package } from 'lucide-react'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const { addItem } = useCart()
  const navigate = useNavigate()
  const ref = useRef(null)
  const [added, setAdded] = useState(false)
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)

  const [debug, setDebug] = useState('init')

  useEffect(() => {
    setDebug('fetching...')
    api.products.list().then(products => {
      setDebug(`got ${products.length} products, id=${id}, match=${products.find(p => String(p.id) === id)?.name || 'NONE'}`)
      if (!Array.isArray(products)) { setLoading(false); return }
      const p = products.find(p => String(p.id) === id)
      setProduct(p || null)
      if (p) setRelated(products.filter(r => r.category === p.category && String(r.id) !== id).slice(0, 3))
      else setRelated([])
      setLoading(false)
    }).catch(e => { setDebug('error: ' + e.message); setLoading(false) })
  }, [id])

  if (loading) {
    return <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}><p style={{ color: '#fff', fontSize: 18 }}>{debug}</p></div>
  }

  if (!product) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 10 }}>
        <p style={{ color: '#fff', fontSize: 18 }}>DEBUG: {debug}</p>
        <div className="text-center">
          <Package size={48} strokeWidth={1} style={{ margin: '0 auto 16px', color: 'var(--color-text-muted)' }} />
          <h2>商品未找到</h2>
          <Link to="/products" className="btn btn-primary mt-3">返回商店</Link>
        </div>
      </div>
    )
  }

  function handleBuyNow() { addItem(product); navigate('/checkout') }
  function handleAddToCart() { addItem(product); setAdded(true); setTimeout(() => setAdded(false), 2000) }

  return (
    <div className="page product-detail-page" ref={ref}>
      <div className="container detail-content">
        <Link to="/products" className="back-link"><ArrowLeft size={16} /> 返回商店</Link>
        <div className="detail-main">
          <div className="detail-visual" style={{ background: product.gradient }}>
            <div className="detail-visual-orb" /><span className="detail-icon">{product.icon}</span>
            <div className="detail-provider-info"><span className="detail-provider-name">{product.provider}</span><span className="detail-category-label">{product.category.toUpperCase()}</span></div>
          </div>
          <div className="detail-info">
            <span className="badge badge-primary">{product.quota}</span>
            <h1 className="detail-name">{product.name}</h1><p className="detail-desc">{product.description}</p>
            <div className="detail-price-card glass">
              <div className="detail-price-row"><span className="detail-price">${product.price}</span><span className="detail-period">/月</span>
                {product.original_price && <><span className="detail-original">${product.original_price}</span><span className="detail-save badge badge-success">省 ${product.original_price - product.price}</span></>}</div>
              <div className="detail-highlights"><span><Zap size={14} /> 即时交付</span><span><Shield size={14} /> 加密传输</span><span><Clock size={14} /> 24/7 可用</span></div>
            </div>
            <div className="detail-actions">
              <button className="btn btn-primary btn-lg pulse-btn" onClick={handleBuyNow}>立即购买</button>
              <button className="btn btn-outline btn-lg" onClick={handleAddToCart}><ShoppingCart size={18} /> {added ? '已添加 ✓' : '加入购物车'}</button>
            </div>
            <div className="detail-features"><h3><CheckCircle size={18} /> 包含功能</h3>
              <ul>{product.features?.map?.((feat, i) => <li key={i}><CheckCircle size={14} /> {feat}</li>)}</ul>
            </div>
          </div>
        </div>
        {related.length > 0 && (
          <div className="detail-related"><h2>相关商品</h2><div className="related-list">
            {related.map(p => (
              <Link to={`/product/${p.id}`} key={p.id} className="related-row">
                <div className="rl-icon" style={{ background: p.gradient }}>{p.icon}</div>
                <div className="rl-info"><span className="rl-name">{p.name}</span><span className="rl-provider">{p.provider}</span></div>
                <span className="rl-price">${p.price}<small>/月</small></span><ArrowRight size={14} className="rl-arrow" />
              </Link>
            ))}</div></div>
        )}
      </div>
    </div>
  )
}
