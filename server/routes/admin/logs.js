import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  const { user_id, model, status, from, to, page = 1, limit = 20 } = req.query
  const clauses = []
  const params = []
  if (user_id) { clauses.push('call_logs.user_id = ?'); params.push(user_id) }
  if (model) { clauses.push('call_logs.model_name = ?'); params.push(model) }
  if (status) { clauses.push('call_logs.status_code = ?'); params.push(status) }
  if (from) { clauses.push('call_logs.created_at >= ?'); params.push(from) }
  if (to) { clauses.push('call_logs.created_at <= ?'); params.push(to) }

  let sql = 'SELECT call_logs.*, users.email as user_email FROM call_logs LEFT JOIN users ON call_logs.user_id = users.id'
  if (clauses.length) sql += ' WHERE ' + clauses.join(' AND ')
  sql += ' ORDER BY call_logs.created_at DESC'

  const countSql = 'SELECT COUNT(*) as c FROM call_logs' + (clauses.length ? ' WHERE ' + clauses.join(' AND ') : '')
  const total = db.prepare(countSql).get(...params).c
  const offset = (Number(page) - 1) * Number(limit)
  const logs = db.prepare(sql + ' LIMIT ? OFFSET ?').all(...params, Number(limit), offset)
  res.json({ logs, total, page: Number(page), limit: Number(limit) })
})

router.get('/stats', (req, res) => {
  const now = Math.floor(Date.now() / 1000)
  const dayStart = now - (now % 86400)

  const callsToday = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE created_at >= ?').get(dayStart).c
  const avgLatency = db.prepare('SELECT COALESCE(AVG(latency_ms), 0) as v FROM call_logs WHERE created_at >= ?').get(dayStart - 86400).v
  const errors = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE status_code >= 400 AND created_at >= ?').get(dayStart).c
  const errorRate = callsToday > 0 ? (errors / callsToday * 100).toFixed(2) : 0
  const totalCost = db.prepare('SELECT COALESCE(SUM(cost), 0) as v FROM call_logs').get().v

  const modelNames = db.prepare('SELECT DISTINCT model_name FROM call_logs WHERE model_name IS NOT NULL').all().map(r => r.model_name)
  const topUsers = db.prepare('SELECT users.email, COUNT(*) as c FROM call_logs JOIN users ON call_logs.user_id = users.id GROUP BY call_logs.user_id ORDER BY c DESC LIMIT 10').all()

  const hours = []
  for (let i = 23; i >= 0; i--) {
    const ts = dayStart - i * 3600
    const cnt = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE created_at >= ? AND created_at < ?').get(ts, ts + 3600).c
    hours.push({ hour: new Date(ts * 1000).getHours() + ':00', count: cnt })
  }

  res.json({ callsToday, avgLatency: Math.round(avgLatency), errorRate: Number(errorRate), totalCost, topUsers, hours, modelNames })
})

router.delete('/', (req, res) => {
  const { before } = req.body
  if (!before) return res.status(400).json({ error: '请指定时间戳' })
  db.prepare('DELETE FROM call_logs WHERE created_at < ?').run(before)
  res.json({ success: true })
})

export default router
