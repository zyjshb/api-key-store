import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ArrowLeft } from 'lucide-react'
import './CartPage.css'

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, count, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const ref = useRef(null)

  useGSAP(() => {
    gsap.from('.cart-content > *', {
      y: 30, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'power3.out',
    })
  }, { scope: ref, dependencies: [items.length] })

  function handleCheckout() {
    if (!user) { navigate('/login'); return }
    navigate('/checkout')
  }

  if (items.length === 0) {
    return (
      <div className="page cart-page" ref={ref}>
        <div className="container cart-empty-state">
          <ShoppingCart size={56} strokeWidth={1} className="cart-empty-icon" />
          <h2>购物车为空</h2>
          <p className="text-muted">挑选你需要的 API 密钥</p>
          <Link to="/products" className="btn btn-primary mt-3">浏览商品</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page cart-page" ref={ref}>
      <div className="container">
        <div className="cart-header">
          <div>
            <h1>购物车</h1>
            <p className="text-muted">{count} 件商品</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={clearCart}>
            <Trash2 size={14} /> 清空
          </button>
        </div>

        <div className="cart-content">
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.productId} className="cart-item card">
                <div className="cart-item-left">
                  <div className="cart-item-visual" style={{ background: item.gradient }}>
                    {item.icon}
                  </div>
                  <div className="cart-item-info">
                    <h3 className="cart-item-name">{item.name}</h3>
                    <span className="cart-item-unit-price">${item.price} /月</span>
                  </div>
                </div>
                <div className="cart-item-right">
                  <div className="quantity-control">
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}><Minus size={14} /></button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}><Plus size={14} /></button>
                  </div>
                  <span className="cart-item-subtotal">${(item.price * item.quantity).toFixed(2)}</span>
                  <button className="btn-remove" onClick={() => removeItem(item.productId)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary card">
            <h3>订单摘要</h3>
            <div className="summary-rows">
              <div className="summary-row"><span>商品数量</span><span>{count} 件</span></div>
              <div className="summary-row"><span>小计</span><span>${total.toFixed(2)}</span></div>
            </div>
            <div className="summary-total-row">
              <span>合计</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button className="btn btn-primary btn-lg cart-checkout-btn" onClick={handleCheckout}>
              {user ? '去结算' : '登录后结算'} <ArrowRight size={18} />
            </button>
            <Link to="/products" className="cart-back">
              <ArrowLeft size={14} /> 继续选购
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
