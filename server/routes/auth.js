import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db.js'
import { SECRET, auth } from '../middleware/auth.js'

const router = Router()

router.post('/register', (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password || password.length < 4) return res.status(400).json({ error: '参数不完整' })
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (existing) return res.status(400).json({ error: '该邮箱已被注册' })

  const hash = bcrypt.hashSync(password, 10)
  const result = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)').run(email, hash, name)
  const user = db.prepare('SELECT id, email, name, role FROM users WHERE id = ?').get(result.lastInsertRowid)
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, SECRET, { expiresIn: '7d' })
  res.json({ token, user })
})

router.post('/login', (req, res) => {
  const { email, password } = req.body
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!user) return res.status(404).json({ error: '该邮箱未注册，请先创建账户', code: 'NOT_FOUND' })
  if (!bcrypt.compareSync(password, user.password)) return res.status(400).json({ error: '密码错误' })
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, SECRET, { expiresIn: '7d' })
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
})

router.get('/me', auth, (req, res) => {
  const user = db.prepare('SELECT id, email, name, role FROM users WHERE id = ?').get(req.user.id)
  if (!user) return res.status(404).json({ error: '用户不存在' })
  res.json(user)
})

export default router
