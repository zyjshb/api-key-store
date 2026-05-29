import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  const now = Math.floor(Date.now() / 1000)
  const dayStart = now - (now % 86400)

  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) as v FROM orders WHERE status != 'refunded'").get().v
  const todayRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) as v FROM orders WHERE status != 'refunded' AND created_at >= ?").get(dayStart).v
  const totalOrders = db.prepare('SELECT COUNT(*) as c FROM orders').get().c
  const totalUsers = db.prepare('SELECT COUNT(*) as c FROM users').get().c

  // QPS: calls in last 60s
  const qps = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE created_at >= ?').get(now - 60).c

  const recentOrders = db.prepare('SELECT orders.*, users.email as user_email FROM orders JOIN users ON orders.user_id = users.id ORDER BY orders.created_at DESC LIMIT 10').all()

  // 24h call volume
  const hours = []
  for (let i = 23; i >= 0; i--) {
    const ts = dayStart - i * 3600
    const cnt = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE created_at >= ? AND created_at < ?').get(ts, ts + 3600).c
    hours.push({ hour: new Date(ts * 1000).getHours() + ':00', count: cnt })
  }

  // 24h token consumption
  const tokens = []
  for (let i = 23; i >= 0; i--) {
    const ts = dayStart - i * 3600
    const row = db.prepare('SELECT COALESCE(SUM(request_tokens),0) as req, COALESCE(SUM(response_tokens),0) as res FROM call_logs WHERE created_at >= ? AND created_at < ?').get(ts, ts + 3600)
    tokens.push({ hour: new Date(ts * 1000).getHours() + ':00', input: row.req, output: row.res })
  }

  const topModels = db.prepare("SELECT model_name, COUNT(*) as c FROM call_logs WHERE model_name IS NOT NULL GROUP BY model_name ORDER BY c DESC LIMIT 6").all()

  // 30-day revenue
  const revenue30d = db.prepare("SELECT DATE(created_at, 'unixepoch') as date, SUM(total) as v FROM orders WHERE status != 'refunded' AND created_at >= ? GROUP BY date ORDER BY date").all(now - 2592000)

  // error rate for today
  const todayCalls = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE created_at >= ?').get(dayStart).c
  const todayErrors = db.prepare('SELECT COUNT(*) as c FROM call_logs WHERE created_at >= ? AND status_code >= 400').get(dayStart).c
  const errorRate = todayCalls > 0 ? ((todayErrors / todayCalls) * 100).toFixed(1) : '0'

  // avg latency today
  const avgLatency = db.prepare('SELECT COALESCE(AVG(latency_ms), 0) as v FROM call_logs WHERE created_at >= ?').get(dayStart).v

  res.json({
    totalRevenue, todayRevenue, totalOrders, totalUsers,
    qps, errorRate: Number(errorRate), avgLatency: Math.round(avgLatency),
    recentOrders, hours, tokens, topModels,
    revenue30d: revenue30d.map(r => ({ date: r.date, revenue: r.v })),
  })
})

export default router
