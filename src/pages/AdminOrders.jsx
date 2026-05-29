import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useOrders } from '../context/OrderContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { CheckCircle2, Package } from 'lucide-react'
import './AdminPage.css'

export default function AdminOrders() {
  const { getAllOrders, updateOrderStatus } = useOrders()
  const [orders, setOrders] = useState([])
  const ref = useRef(null)

  useEffect(() => { getAllOrders().then(setOrders) }, [getAllOrders])

  async function handleComplete(id) {
    await updateOrderStatus(id, 'completed')
    setOrders(await getAllOrders())
  }

  useGSAP(() => {
    gsap.from('.admin-content', { y: 30, opacity: 0, duration: 0.6, ease: 'power3.out' })
  }, { scope: ref })

  return (
    <div className="page admin-page" ref={ref}>
      <div className="container">
        <div className="admin-header">
          <div><h1>订单管理</h1><p>查看和管理所有客户订单 · {orders.length} 个订单</p></div>
          <div className="admin-header-actions"><Link to="/admin/products" className="btn btn-ghost btn-sm">商品管理</Link></div>
        </div>
        <div className="admin-content">
          {orders.length === 0 ? (
            <div className="admin-empty"><Package size={48} strokeWidth={1} style={{ color: 'var(--color-text-muted)', marginBottom: 16 }} /><h3>暂无订单</h3><p className="text-muted">新订单将在这里显示</p></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>订单 ID</th><th>用户</th><th>商品</th><th>金额</th><th>状态</th><th>时间</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td><code className="order-id-code">#{String(order.id).padStart(8, '0')}</code></td>
                      <td className="text-muted">{order.user_id}</td>
                      <td><div className="order-products-cell">{order.items.map((item, i) => <span key={i}>{item.product_name} ×{item.quantity}</span>)}</div></td>
                      <td><strong>${order.total.toFixed(2)}</strong></td>
                      <td><span className={`badge ${order.status === 'paid' ? 'badge-success' : order.status === 'completed' ? 'badge-primary' : 'badge-warning'}`}>{order.status === 'paid' ? '已支付' : order.status === 'completed' ? '已完成' : order.status}</span></td>
                      <td className="text-muted">{new Date(order.created_at * 1000).toLocaleDateString('zh-CN')}</td>
                      <td><div className="table-actions" style={{ justifyContent: 'flex-end' }}>{order.status === 'paid' && <button className="btn btn-sm btn-ghost" onClick={() => handleComplete(order.id)}><CheckCircle2 size={14} /> 标记完成</button>}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
