import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM pricing_rules ORDER BY id DESC').all())
})

router.post('/', (req, res) => {
  const { model_name, input_price, output_price, rate_multiplier, currency } = req.body
  if (!model_name || input_price == null || output_price == null) return res.status(400).json({ error: '模型名、输入价格和输出价格为必填项' })
  const r = db.prepare('INSERT INTO pricing_rules (model_name, input_price, output_price, rate_multiplier, currency) VALUES (?, ?, ?, ?, ?)').run(
    model_name, input_price, output_price, rate_multiplier ?? 1, currency ?? 'USD'
  )
  res.json(db.prepare('SELECT * FROM pricing_rules WHERE id = ?').get(r.lastInsertRowid))
})

router.put('/:id', (req, res) => {
  const pr = db.prepare('SELECT * FROM pricing_rules WHERE id = ?').get(req.params.id)
  if (!pr) return res.status(404).json({ error: '规则不存在' })
  const { model_name, input_price, output_price, rate_multiplier, currency } = req.body
  db.prepare('UPDATE pricing_rules SET model_name=?, input_price=?, output_price=?, rate_multiplier=?, currency=?, updated_at=unixepoch() WHERE id=?').run(
    model_name ?? pr.model_name, input_price ?? pr.input_price, output_price ?? pr.output_price,
    rate_multiplier ?? pr.rate_multiplier, currency ?? pr.currency, req.params.id
  )
  res.json(db.prepare('SELECT * FROM pricing_rules WHERE id = ?').get(req.params.id))
})

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM pricing_rules WHERE id = ?').run(req.params.id)
  res.json({ success: true })
})

export default router
