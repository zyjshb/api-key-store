import { Router } from 'express'
import db from '../../db.js'
import { auth, adminOnly } from '../../middleware/auth.js'

const router = Router()
router.use(auth, adminOnly)

// manual adjust user balance
router.post('/adjust', (req, res) => {
  const { user_id, amount, note } = req.body
  if (!user_id || !amount) return res.status(400).json({ error: '参数不完整' })

  const tx = db.transaction(() => {
    db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(amount, user_id)
    const user = db.prepare('SELECT balance FROM users WHERE id = ?').get(user_id)
    if (!user) throw new Error('用户不存在')
    db.prepare('INSERT INTO balance_transactions (user_id, amount, type, reference, balance_after) VALUES (?, ?, ?, ?, ?)').run(
      user_id, amount, amount > 0 ? 'manual' : 'refund', note || '管理员操作', user.balance
    )
    return user.balance
  })

  try {
    const balance = tx()
    res.json({ success: true, balance })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

export default router
