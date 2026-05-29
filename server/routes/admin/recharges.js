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
  const { status } = req.query
  let sql = 'SELECT r.*, u.email as user_email, u.name as user_name FROM recharge_requests r JOIN users u ON r.user_id = u.id'
  if (status) sql += ' WHERE r.status = ?'
  sql += ' ORDER BY r.created_at DESC LIMIT 100'
  res.json(db.prepare(sql).all(...(status ? [status] : [])))
})

router.put('/:id/approve', (req, res) => {
  const rr = db.prepare('SELECT * FROM recharge_requests WHERE id = ?').get(req.params.id)
  if (!rr) return res.status(404).json({ error: '请求不存在' })
  if (rr.status !== 'pending') return res.status(400).json({ error: '该请求已处理' })

  const code = genCode()
  const now = Math.floor(Date.now() / 1000)

  const tx = db.transaction(() => {
    // create card key (used = auto-redeemed)
    db.prepare('INSERT INTO card_keys (code, type, value, status, created_by, used_by, used_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      code, 'recharge', rr.amount, 'used', rr.user_id, rr.user_id, now
    )
    // add balance
    db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(rr.amount, rr.user_id)
    const user = db.prepare('SELECT balance FROM users WHERE id = ?').get(rr.user_id)
    db.prepare('INSERT INTO balance_transactions (user_id, amount, type, reference, balance_after) VALUES (?, ?, ?, ?, ?)').run(
      rr.user_id, rr.amount, 'recharge', `approved_${code}`, user.balance
    )
    // mark as approved
    db.prepare('UPDATE recharge_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?').run(
      'approved', req.user.id, now, rr.id
    )
    return { balance: user.balance, card_key: code }
  })

  const result = tx()
  res.json({ success: true, ...result })
})

router.put('/:id/reject', (req, res) => {
  const rr = db.prepare('SELECT * FROM recharge_requests WHERE id = ?').get(req.params.id)
  if (!rr) return res.status(404).json({ error: '请求不存在' })
  db.prepare('UPDATE recharge_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?').run(
    'rejected', req.user.id, Math.floor(Date.now() / 1000), rr.id
  )
  res.json({ success: true })
})

export default router
