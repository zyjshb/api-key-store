import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Key, Globe, MessageCircle, Heart } from 'lucide-react'
import './Footer.css'

export default function Footer() {
  const ref = useRef(null)

  useGSAP(() => {
    gsap.from(ref.current, {
      y: 40, opacity: 0, duration: 0.8, ease: 'power2.out',
    })
  }, { scope: ref })

  return (
    <footer className="footer" ref={ref}>
      <div className="footer-glow-line" />
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="logo-icon-wrap">
                <Key size={18} strokeWidth={2.5} />
              </div>
              <span>API<strong>Keys</strong></span>
            </div>
            <p className="footer-desc">为全球开发者提供安全、可靠、即买即用的 API 密钥服务。覆盖 AI、搜索、云服务、数据等领域。</p>
            <div className="footer-social">
              <a href="#" className="social-link"><Globe size={18} /></a>
              <a href="#" className="social-link"><MessageCircle size={18} /></a>
            </div>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>产品</h4>
              <Link to="/products">全部商品</Link>
              <Link to="/products/ai-ml">AI & ML</Link>
              <Link to="/products/cloud">云服务</Link>
              <Link to="/products/data">数据 API</Link>
            </div>
            <div className="footer-col">
              <h4>资源</h4>
              <Link to="/">API 文档</Link>
              <Link to="/">使用指南</Link>
              <Link to="/">常见问题</Link>
              <Link to="/">更新日志</Link>
            </div>
            <div className="footer-col">
              <h4>公司</h4>
              <Link to="/">关于我们</Link>
              <Link to="/">联系我们</Link>
              <Link to="/">隐私政策</Link>
              <Link to="/">服务条款</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>Made with <Heart size={12} className="inline-heart" /> &copy; {new Date().getFullYear()} API Keys Store</p>
        </div>
      </div>
    </footer>
  )
}
