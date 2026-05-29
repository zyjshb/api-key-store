import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM rate_limits ORDER BY id').all())
})

router.post('/', (req, res) => {
  const { name, scope, max_requests, window_seconds, action } = req.body
  if (!name || !scope || !max_requests || !window_seconds) return res.status(400).json({ error: '参数不完整' })
  const r = db.prepare('INSERT INTO rate_limits (name, scope, max_requests, window_seconds, action) VALUES (?, ?, ?, ?, ?)').run(
    name, scope, max_requests, window_seconds, action ?? 'block'
  )
  res.json(db.prepare('SELECT * FROM rate_limits WHERE id = ?').get(r.lastInsertRowid))
})

router.put('/:id', (req, res) => {
  const rl = db.prepare('SELECT * FROM rate_limits WHERE id = ?').get(req.params.id)
  if (!rl) return res.status(404).json({ error: '规则不存在' })
  const { name, scope, max_requests, window_seconds, action, enabled } = req.body
  db.prepare('UPDATE rate_limits SET name=?, scope=?, max_requests=?, window_seconds=?, action=?, enabled=?, updated_at=unixepoch() WHERE id=?').run(
    name ?? rl.name, scope ?? rl.scope, max_requests ?? rl.max_requests, window_seconds ?? rl.window_seconds,
    action ?? rl.action, enabled ?? rl.enabled, req.params.id
  )
  res.json(db.prepare('SELECT * FROM rate_limits WHERE id = ?').get(req.params.id))
})

router.put('/:id/toggle', (req, res) => {
  const rl = db.prepare('SELECT * FROM rate_limits WHERE id = ?').get(req.params.id)
  if (!rl) return res.status(404).json({ error: '规则不存在' })
  const n = rl.enabled ? 0 : 1
  db.prepare('UPDATE rate_limits SET enabled=?, updated_at=unixepoch() WHERE id=?').run(n, req.params.id)
  res.json({ enabled: !!n })
})

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM rate_limits WHERE id = ?').run(req.params.id)
  res.json({ success: true })
})

export default router
