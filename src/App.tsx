import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  Navigate,
} from "react-router-dom"
import { Toaster } from "sonner"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import SearchPage from "@/pages/SearchPage"
import ListingDetailPage from "@/pages/ListingDetailPage"
import CartPage from "@/pages/CartPage"
import LoginPage from "@/pages/LoginPage"
import RegisterPage from "@/pages/RegisterPage"
import CreateListingPage from "@/pages/CreateListingPage"
import AccountPage from "@/pages/AccountPage"
import MessagesPage from "@/pages/MessagesPage"
import ChatPage from "@/pages/ChatPage"
import WishlistPage from "@/pages/WishlistPage"
import CheckoutPage from "@/pages/CheckoutPage"
import SubscriptionCheckoutPage from "@/pages/SubscriptionCheckoutPage"

function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="top-right" richColors closeButton />
    </div>
  )
}

import { useEffect } from "react"
import { useLocation } from "react-router-dom"

function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location])

  return null
}

import { useAppConfigStore } from "@/store/app-config.store"

export function App() {
  const fetchConfig = useAppConfigStore((state) => state.fetchConfig)

  useEffect(() => {
    fetchConfig()
  }, [fetchConfig])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
         <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        <Route element={<RootLayout />}>
          <Route index element={<Navigate replace to="/search" />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="listing/:id" element={<ListingDetailPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
         
          <Route path="sell" element={<CreateListingPage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="account/listings" element={<AccountPage />} />
          <Route path="account/orders" element={<AccountPage />} />
          <Route path="account/upgrade-elite" element={<SubscriptionCheckoutPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="chat/:orderId" element={<ChatPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
