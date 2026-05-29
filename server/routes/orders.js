import { Router } from 'express'
import db from '../db.js'
import { auth, adminOnly } from '../middleware/auth.js'

const router = Router()

function generateKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  return [16, 16, 16, 16].map((l) => Array.from({ length: l }, () => chars[Math.floor(Math.random() * chars.length)]).join('')).join('-')
}

router.post('/', auth, (req, res) => {
  const { items } = req.body
  if (!items || !items.length) return res.status(400).json({ error: '订单为空' })
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)

  const tx = db.transaction(() => {
    const order = db.prepare('INSERT INTO orders (user_id, total, status) VALUES (?, ?, ?)').run(req.user.id, total, 'paid')
    const orderId = order.lastInsertRowid
    const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?,?,?,?,?)')
    for (const item of items) insertItem.run(orderId, item.productId, item.name, item.quantity, item.price)

    const insertKey = db.prepare('INSERT INTO api_keys (user_id, order_id, product_id, product_name, key) VALUES (?,?,?,?,?)')
    const keys = []
    for (const item of items) {
      const key = generateKey()
      insertKey.run(req.user.id, orderId, item.productId, item.name, key)
      keys.push({ id: orderId + '-' + item.productId, orderId, productName: item.name, key, createdAt: Date.now() })
    }
    return { orderId, keys }
  })

  const { orderId, keys } = tx()
  res.json({ order: { id: orderId, total, status: 'paid' }, keys })
})

router.get('/', auth, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id)
  for (const o of orders) o.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id)
  res.json(orders)
})

router.get('/all', auth, adminOnly, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all()
  for (const o of orders) o.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id)
  res.json(orders)
})

router.patch('/:id/status', auth, adminOnly, (req, res) => {
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(req.body.status, req.params.id)
  res.json({ ok: true })
})

router.get('/keys', auth, (req, res) => {
  res.json(db.prepare('SELECT * FROM api_keys WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id))
})

export default router
