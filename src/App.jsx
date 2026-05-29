import { Routes, Route } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import PageTransition from './components/PageTransition'
import HomePage from './pages/HomePage'
import ProductsPage from './pages/ProductsPage'
import ProductDetail from './pages/ProductDetail'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import FeaturePage from './pages/FeaturePage'
import DemoPage from './pages/DemoPage'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main>
        <Routes>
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
          <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
          <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
          <Route path="/dashboard" element={
            <ProtectedRoute><PageTransition><DashboardPage /></PageTransition></ProtectedRoute>
          } />
          <Route path="/admin/products" element={
            <ProtectedRoute adminOnly><PageTransition><AdminProducts /></PageTransition></ProtectedRoute>
          } />
          <Route path="/admin/orders" element={
            <ProtectedRoute adminOnly><PageTransition><AdminOrders /></PageTransition></ProtectedRoute>
          } />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
