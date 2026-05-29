import { useState, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { CATEGORIES } from '../data/products'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Search, ArrowRight, Package } from 'lucide-react'
import './ProductsPage.css'

export default function ProductsPage() {
  const { category } = useParams()
  const { products } = useProducts()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(category || '')
  const gridRef = useRef(null)

  const filtered = products.filter((p) => {
    if (selectedCategory && p.category !== selectedCategory) return false
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.provider.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  useGSAP(() => {
    if (gridRef.current) {
      gsap.from('.product-row', {
        y: 20, opacity: 0, stagger: 0.06, duration: 0.4, ease: 'power2.out',
      })
    }
  }, { scope: gridRef, dependencies: [selectedCategory, search] })

  return (
    <div className="page products-page">
      <div className="container">
        <div className="products-header">
          <h1 className="page-title">API 密钥商店</h1>
          <p className="page-subtitle">浏览全部可用 API 服务，找到最适合你的密钥</p>
        </div>

        <div className="products-toolbar">
          <div className="search-box">
            <Search size={18} strokeWidth={1.5} />
            <input type="text" placeholder="搜索 API 服务或供应商..."
              value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          </div>
          <div className="category-filters">
            <button className={`filter-chip ${!selectedCategory ? 'active' : ''}`} onClick={() => setSelectedCategory('')}>全部</button>
            {CATEGORIES.map((cat) => (
              <button key={cat.id} className={`filter-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}>{cat.icon} {cat.name}</button>
            ))}
          </div>
        </div>

        <div ref={gridRef} key={selectedCategory + search}>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <Package size={48} strokeWidth={1} />
              <h3>没有找到相关商品</h3>
              <p>试试其他搜索关键词或分类筛选</p>
            </div>
          ) : (
            <div className="products-table">
              {filtered.map((p) => (
                <Link to={`/product/${p.id}`} key={p.id} className="product-row">
                  <div className="pr-icon-col">
                    <div className="pr-icon" style={{ background: p.gradient }}>{p.icon}</div>
                  </div>
                  <div className="pr-name-col">
                    <div className="pr-name">{p.name}</div>
                    <div className="pr-provider">{p.provider}</div>
                  </div>
                  <div className="pr-desc-col">{p.description}</div>
                  <div className="pr-meta-col">{p.quota}</div>
                  <div className="pr-price-col">
                    <span className="pr-price">${p.price}<small>/月</small></span>
                    {p.originalPrice && <span className="pr-old">${p.originalPrice}</span>}
                  </div>
                  <div className="pr-arrow-col"><ArrowRight size={16} /></div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
