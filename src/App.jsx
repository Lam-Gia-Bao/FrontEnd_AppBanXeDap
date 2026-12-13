import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import './App.css'
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Shop from "./pages/Shop.jsx";
import Auth from "./pages/Auth.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Journal from "./pages/Journal.jsx";
import JournalDetail from "./pages/JournalDetail.jsx";
import ShippingPolicy from "./pages/ShippingPolicy.jsx";
import WarrantyPolicy from "./pages/WarrantyPolicy.jsx";
import FAQ from "./pages/FAQ.jsx";
import Contact from "./pages/Contact.jsx";
import FeedbackBar from "./components/FeedbackBar.jsx";
import Cart from "./pages/Cart.jsx";
import CartToast from "./components/CartToast.jsx";
import Account from "./pages/Account.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminOrderDetail from "./pages/AdminOrderDetail.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";
import AdminReports from "./pages/AdminReports.jsx";
import AdminProductManagement from "./pages/AdminProductManagement.jsx";
import AdminInventory from "./pages/AdminInventory.jsx";
import AdminJournalManagement from "./pages/AdminJournalManagement.jsx";
import Compare from "./pages/Compare.jsx";
import NotFound from "./pages/NotFound.jsx";
import Advisor from "./pages/Advisor.jsx";
import Categories from "./pages/Categories.jsx";
import About from "./pages/About.jsx";
import AdminCategories from "./pages/AdminCategories.jsx";
import AdminPromotions from "./pages/AdminPromotions.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import Stores from "./pages/Stores.jsx";
import Service from "./pages/Service.jsx";

function AppLayout() {
  const { pathname } = useLocation();
  const isAdminPage = pathname.startsWith("/admin");

  return (
    <div>
      {!isAdminPage && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth />} />
        <Route path="/account" element={<Account />} />
        <Route path="/account/orders" element={<Account />} />
        <Route path="/account/password" element={<Account />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/checkout/success" element={<OrderSuccess />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/journal/:id" element={<JournalDetail />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="/returns-warranty" element={<WarrantyPolicy />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/orders/:orderId" element={<AdminOrderDetail />} />
        <Route path="/admin/products/manage" element={<AdminProductManagement />} />
        <Route path="/admin/categories" element={<AdminCategories />} />
        <Route path="/admin/promotions" element={<AdminPromotions />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/inventory" element={<AdminInventory />} />
        <Route path="/admin/journal" element={<AdminJournalManagement />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/advisor" element={<Advisor />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/service" element={<Service />} />
      </Routes>
      {!isAdminPage && (
        <>
          <FeedbackBar />
          <Footer />
          <CartToast />
        </>
      )}
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App
