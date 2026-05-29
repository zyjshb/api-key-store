import { Routes, Route, Navigate } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import StoreLayout from './components/StoreLayout'
import AdminLayout from './components/AdminLayout'
import PageTransition from './components/PageTransition'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetail from './pages/ProductDetail'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import FeaturePage from './pages/FeaturePage'
import DemoPage from './pages/DemoPage'
import RechargePage from './pages/RechargePage'
import RedeemPage from './pages/RedeemPage'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminProducts from './pages/admin/AdminProducts'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminChannels from './pages/admin/AdminChannels'
import AdminPricing from './pages/admin/AdminPricing'
import AdminUsers from './pages/admin/AdminUsers'
import AdminOrders from './pages/admin/AdminOrders'
import AdminCards from './pages/admin/AdminCards'
import AdminLogs from './pages/admin/AdminLogs'
import AdminRateLimit from './pages/admin/AdminRateLimit'
import AdminSettings from './pages/admin/AdminSettings'
import AdminRecharges from './pages/admin/AdminRecharges'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Admin login – standalone, no layout */}
        <Route path="/admin/login" element={<PageTransition><AdminLoginPage /></PageTransition>} />

        {/* Store routes */}
        <Route element={<StoreLayout />}>
          <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
          <Route path="/products" element={<PageTransition><ProductsPage /></PageTransition>} />
          <Route path="/products/:category" element={<PageTransition><ProductsPage /></PageTransition>} />
          <Route path="/product/:id" element={<PageTransition><ProductDetail /></PageTransition>} />
          <Route path="/cart" element={<PageTransition><CartPage /></PageTransition>} />
          <Route path="/checkout" element={
            <ProtectedRoute><PageTransition><CheckoutPage /></PageTransition></ProtectedRoute>
          } />
          <Route path="/feature/:id" element={<PageTransition><FeaturePage /></PageTransition>} />
          <Route path="/demo" element={<PageTransition><DemoPage /></PageTransition>} />
          <Route path="/redeem" element={<PageTransition><RedeemPage /></PageTransition>} />
          <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
          <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
          <Route path="/dashboard" element={
            <ProtectedRoute><PageTransition><DashboardPage /></PageTransition></ProtectedRoute>
          } />
          <Route path="/recharge" element={
            <ProtectedRoute><PageTransition><RechargePage /></PageTransition></ProtectedRoute>
          } />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>
        }>
          <Route index element={<PageTransition><AdminDashboard /></PageTransition>} />
          <Route path="channels" element={<PageTransition><AdminChannels /></PageTransition>} />
          <Route path="pricing" element={<PageTransition><AdminPricing /></PageTransition>} />
          <Route path="products" element={<PageTransition><AdminProducts /></PageTransition>} />
          <Route path="users" element={<PageTransition><AdminUsers /></PageTransition>} />
          <Route path="orders" element={<PageTransition><AdminOrders /></PageTransition>} />
          <Route path="cards" element={<PageTransition><AdminCards /></PageTransition>} />
          <Route path="logs" element={<PageTransition><AdminLogs /></PageTransition>} />
          <Route path="ratelimit" element={<PageTransition><AdminRateLimit /></PageTransition>} />
          <Route path="settings" element={<PageTransition><AdminSettings /></PageTransition>} />
          <Route path="recharges" element={<PageTransition><AdminRecharges /></PageTransition>} />
          <Route path="old-products" element={<Navigate to="/admin/products" replace />} />
        </Route>
      </Routes>
    </>
  )
}
