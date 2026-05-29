import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'apikey-shop-secret-2024'

function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录' })
  }
  try {
    req.user = jwt.verify(header.slice(7), SECRET)
    next()
  } catch {
    return res.status(401).json({ error: '登录已过期' })
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: '无权限' })
  }
  next()
}

export { auth, adminOnly, SECRET }
