import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  const { status, page = 1, limit = 20 } = req.query
  let sql = 'SELECT orders.*, users.email as user_email FROM orders JOIN users ON orders.user_id = users.id'
  const params = []
  if (status) { sql += ' WHERE orders.status = ?'; params.push(status) }
  sql += ' ORDER BY orders.created_at DESC'
  const total = db.prepare('SELECT COUNT(*) as c FROM orders' + (status ? ' WHERE status = ?' : '')).get(...(status ? [status] : [])).c
  const offset = (Number(page) - 1) * Number(limit)
  const orders = db.prepare(sql + ' LIMIT ? OFFSET ?').all(...params, Number(limit), offset)
  for (const o of orders) {
    o.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id)
  }
  res.json({ orders, total, page: Number(page), limit: Number(limit) })
})

router.put('/:id/status', (req, res) => {
  const { status } = req.body
  if (!status) return res.status(400).json({ error: '请指定状态' })
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id)
  if (!o) return res.status(404).json({ error: '订单不存在' })
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id)
  res.json({ success: true })
})

export default router
