import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { StockProvider } from './context/StockContext';

// Lazy-loaded pages
const LoginPage = lazy(() => import('./pages/LoginPage'));
const OTPPage = lazy(() => import('./pages/OTPPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductListingPage = lazy(() => import('./pages/ProductListingPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Page loader fallback
function PageLoader() {
  return (
    <div className="min-h-screen bg-[#f8f7ff] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 gradient-purple rounded-2xl flex items-center justify-center animate-pulse">
          <span className="text-white font-black text-xl">S</span>
        </div>
        <p className="text-[#7c3aed] text-sm font-semibold">Loading...</p>
      </div>
    </div>
  );
}

// Protected route wrapper
function ProtectedRoute({ children }) {
  const { isLoggedIn } = useAuth();
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/otp" element={<OTPPage />} />

        {/* Protected routes */}
        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/category/:id" element={<ProtectedRoute><CategoryPage /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><ProductListingPage /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />

        {/* Redirects */}
        <Route path="/" element={<Navigate to="/home" replace />} />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StockProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </StockProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
