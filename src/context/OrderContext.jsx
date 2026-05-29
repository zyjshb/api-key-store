import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { api } from '../api'
import { useAuth } from './AuthContext'

const OrderContext = createContext(null)

export function OrderProvider({ children }) {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [apiKeys, setApiKeys] = useState([])

  const fetchOrders = useCallback(async () => {
    if (!user) { setOrders([]); return }
    try { setOrders(await api.orders.list()) } catch {}
  }, [user])

  const fetchKeys = useCallback(async () => {
    if (!user) { setApiKeys([]); return }
    try { setApiKeys(await api.orders.keys()) } catch {}
  }, [user])

  useEffect(() => { fetchOrders(); fetchKeys() }, [fetchOrders, fetchKeys])

  async function createOrder(userId, items, total) {
    const data = await api.orders.create(items)
    await fetchOrders()
    await fetchKeys()
    return data
  }

  function getUserOrders() { return orders }
  function getUserApiKeys() { return apiKeys }

  async function getAllOrders() {
    try { return await api.orders.all() } catch { return [] }
  }

  async function updateOrderStatus(orderId, status) {
    await api.orders.updateStatus(orderId, status)
    await fetchOrders()
  }

  return (
    <OrderContext.Provider value={{ orders, apiKeys, createOrder, getUserOrders, getUserApiKeys, getAllOrders, updateOrderStatus }}>
      {children}
    </OrderContext.Provider>
  )
}

export function useOrders() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error('useOrders must be used within OrderProvider')
  return ctx
}
