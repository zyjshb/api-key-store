import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  const channels = db.prepare('SELECT * FROM channels ORDER BY priority DESC, id DESC').all()
  res.json(channels)
})

router.post('/', (req, res) => {
  const { name, provider_type, base_url, api_key, priority, config } = req.body
  if (!name || !provider_type || !base_url) return res.status(400).json({ error: '名称、渠道类型和基础URL为必填项' })
  const r = db.prepare('INSERT INTO channels (name, provider_type, base_url, api_key, priority, config) VALUES (?, ?, ?, ?, ?, ?)').run(
    name, provider_type, base_url, api_key || '', priority || 0, JSON.stringify(config || {})
  )
  res.json(db.prepare('SELECT * FROM channels WHERE id = ?').get(r.lastInsertRowid))
})

router.put('/:id', (req, res) => {
  const { name, provider_type, base_url, api_key, status, priority, config } = req.body
  const ch = db.prepare('SELECT * FROM channels WHERE id = ?').get(req.params.id)
  if (!ch) return res.status(404).json({ error: '渠道不存在' })
  db.prepare('UPDATE channels SET name=?, provider_type=?, base_url=?, api_key=?, status=?, priority=?, config=? WHERE id=?').run(
    name ?? ch.name, provider_type ?? ch.provider_type, base_url ?? ch.base_url,
    api_key ?? ch.api_key, status ?? ch.status, priority ?? ch.priority,
    config ? JSON.stringify(config) : ch.config, req.params.id
  )
  res.json(db.prepare('SELECT * FROM channels WHERE id = ?').get(req.params.id))
})

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM channels WHERE id = ?').run(req.params.id)
  res.json({ success: true })
})

router.get('/:id/routes', (req, res) => {
  const routes = db.prepare('SELECT * FROM model_routes WHERE channel_id = ? ORDER BY id').all(req.params.id)
  res.json(routes)
})

router.post('/:id/routes', (req, res) => {
  const { model_name, weight } = req.body
  if (!model_name) return res.status(400).json({ error: '模型名称为必填项' })
  const r = db.prepare('INSERT INTO model_routes (channel_id, model_name, weight) VALUES (?, ?, ?)').run(req.params.id, model_name, weight ?? 100)
  res.json(db.prepare('SELECT * FROM model_routes WHERE id = ?').get(r.lastInsertRowid))
})

router.put('/:id/routes/:routeId', (req, res) => {
  const { model_name, weight, enabled } = req.body
  const rt = db.prepare('SELECT * FROM model_routes WHERE id = ? AND channel_id = ?').get(req.params.routeId, req.params.id)
  if (!rt) return res.status(404).json({ error: '路由不存在' })
  db.prepare('UPDATE model_routes SET model_name=?, weight=?, enabled=? WHERE id=?').run(
    model_name ?? rt.model_name, weight ?? rt.weight, enabled ?? rt.enabled, req.params.routeId
  )
  res.json(db.prepare('SELECT * FROM model_routes WHERE id = ?').get(req.params.routeId))
})

router.delete('/:id/routes/:routeId', (req, res) => {
  db.prepare('DELETE FROM model_routes WHERE id = ? AND channel_id = ?').run(req.params.routeId, req.params.id)
  res.json({ success: true })
})

export default router
