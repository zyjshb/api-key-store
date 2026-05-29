import { Router } from 'express'
import dashboard from './dashboard.js'
import channels from './channels.js'
import pricing from './pricing.js'
import users from './users.js'
import orders from './orders.js'
import cards from './cards.js'
import logs from './logs.js'
import ratelimit from './ratelimit.js'
import settings from './settings.js'
import balance from './balance.js'
import recharges from './recharges.js'

const router = Router()

router.use('/dashboard', dashboard)
router.use('/channels', channels)
router.use('/pricing', pricing)
router.use('/users', users)
router.use('/orders', orders)
router.use('/cards', cards)
router.use('/logs', logs)
router.use('/ratelimit', ratelimit)
router.use('/settings', settings)
router.use('/balance', balance)
router.use('/recharges', recharges)

export default router
