import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'
import crypto from 'crypto'

const router = Router()
router.use(auth, adminOnly)

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const g = (n) => Array.from({ length: n }, () => chars[crypto.randomInt(chars.length)]).join('')
  return `${g(4)}-${g(4)}-${g(4)}-${g(4)}`
}

router.get('/', (req, res) => {
  const { status, type, batch_id, page = 1, limit = 20 } = req.query
  let sql = 'SELECT card_keys.*, u.email as used_email FROM card_keys LEFT JOIN users u ON card_keys.used_by = u.id'
  const clauses = []
  const params = []
  if (status) { clauses.push('card_keys.status = ?'); params.push(status) }
  if (type) { clauses.push('card_keys.type = ?'); params.push(type) }
  if (batch_id) { clauses.push('card_keys.batch_id = ?'); params.push(batch_id) }
  if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ')
  sql += ' ORDER BY card_keys.created_at DESC'
  const total = db.prepare('SELECT COUNT(*) as c FROM card_keys' + (clauses.length ? ' WHERE ' + clauses.join(' AND ') : '')).get(...params).c
  const offset = (Number(page) - 1) * Number(limit)
  const cards = db.prepare(sql + ' LIMIT ? OFFSET ?').all(...params, Number(limit), offset)
  res.json({ cards, total, page: Number(page), limit: Number(limit) })
})

router.post('/', (req, res) => {
  const { type, value, expires_in_days } = req.body
  if (!type || value == null) return res.status(400).json({ error: '参数不完整' })
  const code = genCode()
  const expires = expires_in_days ? Math.floor(Date.now() / 1000) + expires_in_days * 86400 : null
  const r = db.prepare('INSERT INTO card_keys (code, type, value, expires_at, created_by) VALUES (?, ?, ?, ?, ?)').run(
    code, type, value, expires, req.user.id
  )
  res.json(db.prepare('SELECT * FROM card_keys WHERE id = ?').get(r.lastInsertRowid))
})

router.post('/batch', (req, res) => {
  const { count, type, value, expires_in_days } = req.body
  if (!count || !type || value == null) return res.status(400).json({ error: '参数不完整' })
  const batch_id = 'BATCH-' + Date.now().toString(36).toUpperCase()
  const expires = expires_in_days ? Math.floor(Date.now() / 1000) + expires_in_days * 86400 : null
  const stmt = db.prepare('INSERT INTO card_keys (code, type, value, batch_id, expires_at, created_by) VALUES (?, ?, ?, ?, ?, ?)')
  const cards = []
  const tx = db.transaction(() => {
    for (let i = 0; i < Number(count); i++) {
      const code = genCode()
      stmt.run(code, type, value, batch_id, expires, req.user.id)
      cards.push({ code, type, value })
    }
  })
  tx()
  res.json({ batch_id, count: Number(count), cards })
})

router.put('/:id', (req, res) => {
  const { status } = req.body
  if (!status) return res.status(400).json({ error: '请指定状态' })
  db.prepare('UPDATE card_keys SET status = ? WHERE id = ?').run(status, req.params.id)
  res.json({ success: true })
})

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM card_keys WHERE id = ? AND status = ?').run(req.params.id, 'active')
  res.json({ success: true })
})

router.get('/batches/list', (req, res) => {
  const batches = db.prepare("SELECT batch_id, type, value, COUNT(*) as count, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) as active_count, SUM(CASE WHEN status='used' THEN 1 ELSE 0 END) as used_count, MIN(created_at) as created_at FROM card_keys WHERE batch_id IS NOT NULL GROUP BY batch_id ORDER BY created_at DESC").all()
  res.json(batches)
})

router.get('/stats/summary', (req, res) => {
  const active = db.prepare("SELECT COUNT(*) as c FROM card_keys WHERE status='active'").get().c
  const used = db.prepare("SELECT COUNT(*) as c FROM card_keys WHERE status='used'").get().c
  const unredeemed = db.prepare("SELECT COALESCE(SUM(value), 0) as v FROM card_keys WHERE status='active'").get().v
  res.json({ active, used, unredeemed })
})

export default router
