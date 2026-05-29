import { Router } from 'express'
import db from '../db.js'
import { auth, adminOnly } from '../middleware/auth.js'

const router = Router()

router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY id').all()
  res.json(products.map((p) => ({ ...p, features: JSON.parse(p.features || '[]') })))
})

router.post('/', auth, adminOnly, (req, res) => {
  const { name, category, provider, description, price, originalPrice, quota, icon, gradient, features, billing_mode } = req.body
  if (!name || !price) return res.status(400).json({ error: '名称和价格必填' })
  const r = db.prepare('INSERT INTO products (name, category, provider, description, price, original_price, quota, icon, gradient, features, billing_mode) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(name, category || '', provider || '', description || '', price, originalPrice || null, quota || '', icon || '📦', gradient || '', JSON.stringify(features || []), billing_mode || 'subscription')
  res.json({ id: r.lastInsertRowid })
})

router.put('/:id', auth, adminOnly, (req, res) => {
  const { name, category, provider, description, price, originalPrice, quota, icon, gradient, features, billing_mode } = req.body
  db.prepare('UPDATE products SET name=?, category=?, provider=?, description=?, price=?, original_price=?, quota=?, icon=?, gradient=?, features=?, billing_mode=? WHERE id=?')
    .run(name, category, provider, description, price, originalPrice || null, quota, icon, gradient, JSON.stringify(features || []), billing_mode || 'subscription', req.params.id)
  res.json({ ok: true })
})

router.delete('/:id', auth, adminOnly, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

export default router
