import { Router } from 'express'
import db from '../db.js'
import { auth } from '../middleware/auth.js'

const router = Router()

// get current balance
router.get('/', auth, (req, res) => {
  const user = db.prepare('SELECT id, balance FROM users WHERE id = ?').get(req.user.id)
  res.json({ balance: user.balance || 0 })
})

// redeem card key
router.post('/redeem', auth, (req, res) => {
  const { code } = req.body
  if (!code) return res.status(400).json({ error: '请输入卡密' })

  const card = db.prepare("SELECT * FROM card_keys WHERE code = ? AND status = 'active'").get(code)
  if (!card) return res.status(400).json({ error: '卡密无效或已被使用' })

  const now = Math.floor(Date.now() / 1000)
  if (card.expires_at && card.expires_at < now) {
    return res.status(400).json({ error: '卡密已过期' })
  }

  const tx = db.transaction(() => {
    db.prepare("UPDATE card_keys SET status = 'used', used_by = ?, used_at = ? WHERE id = ?").run(req.user.id, now, card.id)
    db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?').run(card.value, req.user.id)
    const user = db.prepare('SELECT balance FROM users WHERE id = ?').get(req.user.id)
    db.prepare('INSERT INTO balance_transactions (user_id, amount, type, reference, balance_after) VALUES (?, ?, ?, ?, ?)').run(
      req.user.id, card.value, 'recharge', `card_${card.id}`, user.balance
    )
    return user.balance
  })

  const newBalance = tx()
  res.json({ success: true, balance: newBalance, amount: card.value })
})

// submit recharge request (user pays → admin reviews)
router.post('/request', auth, (req, res) => {
  const { amount, method, txn_id, note, verify_code } = req.body
  if (!amount || amount <= 0) return res.status(400).json({ error: '请输入有效金额' })
  if (!method) return res.status(400).json({ error: '请选择支付方式' })

  const vcode = verify_code || Math.random().toString(36).slice(2, 8).toUpperCase()

  db.prepare('INSERT INTO recharge_requests (user_id, amount, method, txn_id, note, verify_code) VALUES (?, ?, ?, ?, ?, ?)').run(
    req.user.id, amount, method, txn_id || '', note || '', vcode
  )
  res.json({ success: true, message: '充值请求已提交，等待管理员审核', verify_code: verifyCode })
})

// get my recharge requests
router.get('/requests', auth, (req, res) => {
  const list = db.prepare('SELECT * FROM recharge_requests WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(req.user.id)
  res.json(list)
})

// get transaction history
router.get('/transactions', auth, (req, res) => {
  const txs = db.prepare('SELECT * FROM balance_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(req.user.id)
  res.json(txs)
})

export default router
