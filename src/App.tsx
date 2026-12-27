import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { Layout } from './components/Layout.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { CartPage } from './pages/CartPage.js';
import { CheckoutPage } from './pages/CheckoutPage.js';
import { GenieChatPage } from './pages/GenieChatPage.js';
import { LandingPage } from './pages/LandingPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { MenuBrowsingPage } from './pages/MenuBrowsingPage.js';
import { DishDetailsPage } from './pages/DishDetailsPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage.js';
import { OrderHistoryPage } from './pages/OrderHistoryPage.js';
import { OrderTrackingPage } from './pages/OrderTrackingPage.js';
import { ProfilePage } from './pages/ProfilePage.js';
import { RegisterPage } from './pages/RegisterPage.js';
import { RestaurantDetailsPage } from './pages/RestaurantDetailsPage.js';
import { RestaurantsPage } from './pages/RestaurantsPage.js';
import { SearchFilterPage } from './pages/SearchFilterPage.js';
import { AuthProvider } from './state/AuthContext.js';
import { CartProvider } from './state/CartContext.js';

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/restaurants" element={<RestaurantsPage />} />
        <Route path="/restaurants/:id" element={<RestaurantDetailsPage />} />
        <Route path="/restaurants/:id/menu" element={<MenuBrowsingPage />} />
        <Route path="/dishes/:id" element={<DishDetailsPage />} />
        <Route path="/search" element={<SearchFilterPage />} />
        <Route path="/menu" element={<SearchFilterPage />} />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrderHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderTrackingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id/confirmed"
          element={
            <ProtectedRoute>
              <OrderConfirmationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/genie"
          element={
            <ProtectedRoute>
              <GenieChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
