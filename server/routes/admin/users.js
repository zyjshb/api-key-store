import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'
import crypto from 'crypto'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  const { search } = req.query
  let users
  if (search) {
    users = db.prepare("SELECT id, email, name, role, created_at FROM users WHERE email LIKE ? OR name LIKE ? ORDER BY id").all(`%${search}%`, `%${search}%`)
  } else {
    users = db.prepare('SELECT id, email, name, role, created_at FROM users ORDER BY id').all()
  }
  const quotas = db.prepare('SELECT * FROM user_quotas').all()
  const qmap = {}
  for (const q of quotas) qmap[q.user_id] = q
  res.json(users.map(u => ({ ...u, quota: qmap[u.id] || null })))
})

router.get('/:id', (req, res) => {
  const user = db.prepare('SELECT id, email, name, role, created_at FROM users WHERE id = ?').get(req.params.id)
  if (!user) return res.status(404).json({ error: '用户不存在' })
  const quota = db.prepare('SELECT * FROM user_quotas WHERE user_id = ?').get(req.params.id)
  const keys = db.prepare('SELECT id, product_name, key, created_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC').all(req.params.id)
  const orders = db.prepare('SELECT orders.* FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.params.id)
  res.json({ ...user, quota, keys, orders })
})

router.get('/:id/quota', (req, res) => {
  const quota = db.prepare('SELECT * FROM user_quotas WHERE user_id = ?').get(req.params.id)
  res.json(quota || { user_id: Number(req.params.id), total_requests: 0, used_requests: 0, total_tokens: 0, used_tokens: 0, reset_period: 'monthly' })
})

router.put('/:id/quota', (req, res) => {
  const { total_requests, total_tokens, reset_period } = req.body
  const existing = db.prepare('SELECT * FROM user_quotas WHERE user_id = ?').get(req.params.id)
  if (existing) {
    db.prepare('UPDATE user_quotas SET total_requests=?, total_tokens=?, reset_period=?, updated_at=unixepoch() WHERE user_id=?').run(
      total_requests ?? existing.total_requests, total_tokens ?? existing.total_tokens,
      reset_period ?? existing.reset_period, req.params.id
    )
  } else {
    db.prepare('INSERT INTO user_quotas (user_id, total_requests, total_tokens, reset_period) VALUES (?, ?, ?, ?)').run(
      req.params.id, total_requests ?? 1000, total_tokens ?? 1000000, reset_period ?? 'monthly'
    )
  }
  res.json(db.prepare('SELECT * FROM user_quotas WHERE user_id = ?').get(req.params.id))
})

router.get('/:id/keys', (req, res) => {
  res.json(db.prepare('SELECT id, product_name, key, created_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC').all(req.params.id))
})

router.delete('/:id', (req, res) => {
  const u = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)
  if (!u) return res.status(404).json({ error: '用户不存在' })
  if (u.role === 'admin') {
    const admins = db.prepare('SELECT COUNT(*) as c FROM users WHERE role = ?').get('admin').c
    if (admins <= 1) return res.status(400).json({ error: '不能删除唯一的管理员' })
  }
  db.prepare('DELETE FROM user_quotas WHERE user_id = ?').run(req.params.id)
  db.prepare('DELETE FROM api_keys WHERE user_id = ?').run(req.params.id)
  db.prepare('DELETE FROM orders WHERE user_id = ?').run(req.params.id)
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id)
  res.json({ success: true })
})

router.post('/:id/keys', (req, res) => {
  const { product_id, product_name } = req.body
  if (!product_name) return res.status(400).json({ error: '请指定商品' })
  const key = 'sk-' + crypto.randomBytes(24).toString('hex')
  const r = db.prepare('INSERT INTO api_keys (user_id, order_id, product_id, product_name, key) VALUES (?, NULL, ?, ?, ?)').run(
    req.params.id, product_id || null, product_name, key
  )
  res.json({ id: r.lastInsertRowid, key, product_name })
})

export default router
