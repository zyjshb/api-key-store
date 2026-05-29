import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all()
  const obj = {}
  for (const r of rows) obj[r.key] = r.value
  res.json(obj)
})

router.put('/', (req, res) => {
  const stmt = db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, unixepoch()) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = unixepoch()')
  const tx = db.transaction((data) => {
    for (const [k, v] of Object.entries(data)) {
      stmt.run(k, String(v))
    }
  })
  tx(req.body)
  res.json({ success: true })
})

export default router
