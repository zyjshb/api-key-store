import { Router } from 'express'
import db from './db.js'

const router = Router()

// API key auth middleware
function keyAuth(req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: { message: 'Missing or invalid API key', type: 'auth_error' } })
  }
  const key = auth.slice(7)
  const apiKey = db.prepare('SELECT * FROM api_keys WHERE key = ?').get(key)
  if (!apiKey) {
    return res.status(401).json({ error: { message: 'Invalid API key', type: 'auth_error' } })
  }
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(apiKey.user_id)
  if (!user) {
    return res.status(401).json({ error: { message: 'User not found', type: 'auth_error' } })
  }
  req.apiKey = apiKey
  req.apiUser = user
  next()
}

// OpenAI-compatible chat completions
router.post('/v1/chat/completions', keyAuth, async (req, res) => {
  const { model, messages, stream } = req.body || {}
  const user = req.apiUser
  const apiKey = req.apiKey

  if (!model) return res.status(400).json({ error: { message: 'model is required', type: 'invalid_request_error' } })

  // find routing: model_routes → channel
  const route = db.prepare('SELECT mr.*, c.base_url, c.api_key, c.provider_type FROM model_routes mr JOIN channels c ON mr.channel_id = c.id WHERE mr.model_name = ? AND mr.enabled = 1 AND c.status = ? ORDER BY mr.weight DESC LIMIT 1').get(model, 'active')
  if (!route) {
    // no route found, return mock response for demo or error
    return res.status(400).json({ error: { message: `No active channel found for model: ${model}`, type: 'invalid_request_error' } })
  }

  // check balance / quota
  const billingMode = apiKey.billing_mode || 'subscription'
  let pricingRule = db.prepare('SELECT * FROM pricing_rules WHERE model_name = ?').get(model)

  if (billingMode === 'payg') {
    if ((user.balance || 0) <= 0) {
      return res.status(402).json({ error: { message: 'Insufficient balance. Please top up.', type: 'insufficient_balance' } })
    }
  } else {
    // subscription: check quota
    const quota = db.prepare('SELECT * FROM user_quotas WHERE user_id = ?').get(user.id)
    if (quota && quota.total_requests > 0 && quota.used_requests >= quota.total_requests) {
      return res.status(429).json({ error: { message: 'Monthly quota exceeded', type: 'quota_exceeded' } })
    }
  }

  // forward to upstream
  const startTime = Date.now()
  let statusCode = 200
  let errorMsg = null
  let reqTokens = 0
  let resTokens = 0
  let responseBody = null

  try {
    const url = route.base_url.replace(/\/+$/, '') + '/v1/chat/completions'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)

    const upstreamRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${route.api_key}`,
        ...(route.provider_type === 'azure' ? { 'api-key': route.api_key } : {}),
      },
      body: JSON.stringify({ model, messages, stream: false }),
      signal: controller.signal,
    })
    clearTimeout(timeout)

    statusCode = upstreamRes.status
    const text = await upstreamRes.text()

    try {
      responseBody = JSON.parse(text)
    } catch {
      responseBody = { error: { message: 'Upstream returned invalid response' } }
      statusCode = 502
    }

    if (upstreamRes.ok && responseBody.usage) {
      reqTokens = responseBody.usage.prompt_tokens || 0
      resTokens = responseBody.usage.completion_tokens || 0
      if (!responseBody.usage.total_tokens) {
        responseBody.usage.total_tokens = reqTokens + resTokens
      }
    }

    if (!upstreamRes.ok) {
      errorMsg = responseBody.error?.message || `Upstream error ${statusCode}`
    }
  } catch (e) {
    statusCode = 502
    errorMsg = e.message
    responseBody = { error: { message: `Upstream request failed: ${e.message}`, type: 'proxy_error' } }
  }

  // calculate cost
  let cost = 0
  if (pricingRule) {
    cost = (reqTokens * pricingRule.input_price + resTokens * pricingRule.output_price) / 1000 * pricingRule.rate_multiplier
  } else if (reqTokens + resTokens > 0) {
    cost = (reqTokens + resTokens) * 0.000002
  }

  // deduct
  const now = Math.floor(Date.now() / 1000)
  if (billingMode === 'payg' && cost > 0) {
    const newBalance = (user.balance || 0) - cost
    db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(Math.max(0, newBalance), user.id)
    db.prepare('INSERT INTO balance_transactions (user_id, amount, type, reference, balance_after) VALUES (?, ?, ?, ?, ?)').run(
      user.id, -cost, 'consumption', `call_${Date.now()}`, Math.max(0, newBalance)
    )
  } else {
    // subscription: increment used counters
    db.prepare('UPDATE user_quotas SET used_requests = used_requests + 1, used_tokens = used_tokens + ?, updated_at = unixepoch() WHERE user_id = ?').run(reqTokens + resTokens, user.id)
  }

  // log
  db.prepare('INSERT INTO call_logs (user_id, api_key_id, model_name, channel_id, request_tokens, response_tokens, latency_ms, status_code, error_message, cost, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    user.id, apiKey.id, model, route.channel_id, reqTokens, resTokens, Date.now() - startTime, statusCode, errorMsg, cost, req.ip || req.socket?.remoteAddress, now
  )

  res.status(statusCode).json(responseBody)
})

// Anthropic-compatible messages
router.post('/v1/messages', keyAuth, async (req, res) => {
  const { model, messages, max_tokens, stream } = req.body || {}
  const user = req.apiUser
  const apiKey = req.apiKey

  if (!model) return res.status(400).json({ error: { type: 'error', error: { message: 'model is required' } } })

  const route = db.prepare('SELECT mr.*, c.base_url, c.api_key, c.provider_type FROM model_routes mr JOIN channels c ON mr.channel_id = c.id WHERE mr.model_name = ? AND mr.enabled = 1 AND c.status = ? ORDER BY mr.weight DESC LIMIT 1').get(model, 'active')
  if (!route) {
    return res.status(400).json({ error: { type: 'error', error: { message: `No active channel for model: ${model}` } } })
  }

  const billingMode = apiKey.billing_mode || 'subscription'
  if (billingMode === 'payg' && (user.balance || 0) <= 0) {
    return res.status(402).json({ error: { type: 'error', error: { message: 'Insufficient balance' } } })
  }

  const startTime = Date.now()
  let statusCode = 200
  let errorMsg = null
  let reqTokens = 0
  let resTokens = 0
  let responseBody = null

  try {
    const url = route.base_url.replace(/\/+$/, '') + '/v1/messages'
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)

    const upstreamRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': route.api_key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model, messages, max_tokens: max_tokens || 1024, stream: false }),
      signal: controller.signal,
    })
    clearTimeout(timeout)

    statusCode = upstreamRes.status
    const text = await upstreamRes.text()
    try { responseBody = JSON.parse(text) } catch { responseBody = { error: { message: 'Invalid upstream response' } }; statusCode = 502 }

    if (upstreamRes.ok && responseBody.usage) {
      reqTokens = responseBody.usage.input_tokens || 0
      resTokens = responseBody.usage.output_tokens || 0
    }
    if (!upstreamRes.ok) errorMsg = responseBody.error?.message || `Upstream error ${statusCode}`
  } catch (e) {
    statusCode = 502
    errorMsg = e.message
    responseBody = { error: { type: 'error', error: { message: `Upstream failed: ${e.message}` } } }
  }

  let pricingRule = db.prepare('SELECT * FROM pricing_rules WHERE model_name = ?').get(model)
  let cost = 0
  if (pricingRule) {
    cost = (reqTokens * pricingRule.input_price + resTokens * pricingRule.output_price) / 1000 * pricingRule.rate_multiplier
  }

  const now = Math.floor(Date.now() / 1000)
  if (billingMode === 'payg' && cost > 0) {
    const newBalance = (user.balance || 0) - cost
    db.prepare('UPDATE users SET balance = ? WHERE id = ?').run(Math.max(0, newBalance), user.id)
    db.prepare('INSERT INTO balance_transactions (user_id, amount, type, reference, balance_after) VALUES (?, ?, ?, ?, ?)').run(user.id, -cost, 'consumption', `call_${Date.now()}`, Math.max(0, newBalance))
  } else {
    db.prepare('UPDATE user_quotas SET used_requests = used_requests + 1, used_tokens = used_tokens + ?, updated_at = unixepoch() WHERE user_id = ?').run(reqTokens + resTokens, user.id)
  }

  db.prepare('INSERT INTO call_logs (user_id, api_key_id, model_name, channel_id, request_tokens, response_tokens, latency_ms, status_code, error_message, cost, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    user.id, apiKey.id, model, route.channel_id, reqTokens, resTokens, Date.now() - startTime, statusCode, errorMsg, cost, req.ip || req.socket?.remoteAddress, now
  )

  res.status(statusCode).json(responseBody)
})

export default router
