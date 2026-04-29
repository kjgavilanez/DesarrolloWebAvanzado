import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import MainLayout from '../layouts/MainLayout';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import AdminDashboard from '../pages/admin/Dashboard';
import AdminOrders from '../pages/admin/Orders';
import AdminProducts from '../pages/admin/Products';
import AdminInventory from '../pages/admin/Inventory';
import AdminCustomers from '../pages/admin/Customers';
import AdminUsers from '../pages/admin/Users';
import AdminPayments from '../pages/admin/Payments';
import AdminReports from '../pages/admin/Reports';
import AdminAudit from '../pages/admin/Audit';
import Home from '../pages/home/Home';
import Cart from '../pages/shop/Cart';
import Checkout from '../pages/shop/Checkout';
import CustomerOrders from '../pages/shop/Orders';
import SupportCustomers from '../pages/support/Customers';
import SupportInventory from '../pages/support/Inventory';
import SupportOrders from '../pages/support/Orders';
import SupportPayments from '../pages/support/Payments';
import SupportReports from '../pages/support/Reports';
import SupportWhatsApp from '../pages/support/WhatsApp';
import NotFound from '../pages/NotFound';
import Unauthorized from '../pages/Unauthorized';
import ProtectedRoute from './ProtectedRoute';
import VerifyEmail from '../pages/auth/VerifyEmail';
import Profile from '../pages/shop/Profile';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="home" element={<Navigate to="/" replace />} />
          <Route path="shop" element={<Home />} />

          <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="orders" element={<CustomerOrders />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["admin", "support"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="inventory" element={<AdminInventory />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="audit" element={<AdminAudit />} />
          </Route>

          <Route path="/support" element={<AdminLayout />}>
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<SupportOrders />} />
            <Route path="inventory" element={<SupportInventory />} />
            <Route path="payments" element={<SupportPayments />} />
            <Route path="customers" element={<SupportCustomers />} />
            <Route path="whatsapp" element={<SupportWhatsApp />} />
            <Route path="reports" element={<SupportReports />} />
          </Route>
        </Route>

        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Routes>
    </BrowserRouter>
  );
}