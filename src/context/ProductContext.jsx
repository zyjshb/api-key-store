import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from '../api'

const ProductContext = createContext(null)

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([])

  const fetchProducts = useCallback(async () => {
    try { setProducts(await api.products.list()) } catch {}
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  async function addProduct(data) {
    await api.products.create(data)
    await fetchProducts()
  }

  async function updateProduct(id, data) {
    await api.products.update(id, data)
    await fetchProducts()
  }

  async function deleteProduct(id) {
    await api.products.remove(id)
    await fetchProducts()
  }

  const categories = [...new Set(products.map((p) => p.category))]
    .map((id) => ({ id, name: { 'ai-ml': 'AI & ML', search: 'Search', cloud: 'Cloud', data: 'Data', payment: 'Payment' }[id] || id }))

  return (
    <ProductContext.Provider value={{ products, addProduct, updateProduct, deleteProduct, categories }}>
      {children}
    </ProductContext.Provider>
  )
}

export function useProducts() {
  const ctx = useContext(ProductContext)
  if (!ctx) throw new Error('useProducts must be used within ProductProvider')
  return ctx
}
