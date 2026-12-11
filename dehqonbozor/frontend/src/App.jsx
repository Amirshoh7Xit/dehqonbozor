import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { PageLoader } from './components/ui/misc';
import Home from './pages/Home';

// Code-splitting: each page loads on demand / Har sahifa alohida yuklanadi
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Prices = lazy(() => import('./pages/Prices'));
const FarmerProfile = lazy(() => import('./pages/FarmerProfile'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Requests = lazy(() => import('./pages/Requests'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Profile = lazy(() => import('./pages/Profile'));
const FarmerDashboard = lazy(() => import('./pages/dashboard/FarmerDashboard'));
const ProductForm = lazy(() => import('./pages/dashboard/ProductForm'));
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'));
const NotFound = lazy(() => import('./pages/NotFound'));

const guard = (el, roles) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductDetail />} />
          <Route path="prices" element={<Prices />} />
          <Route path="farmers/:id" element={<FarmerProfile />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />

          <Route path="requests" element={guard(<Requests />, ['buyer', 'farmer'])} />
          <Route path="notifications" element={guard(<Notifications />)} />
          <Route path="profile" element={guard(<Profile />)} />

          <Route path="dashboard" element={guard(<FarmerDashboard />, ['farmer'])} />
          <Route path="dashboard/products/new" element={guard(<ProductForm />, ['farmer'])} />
          <Route path="dashboard/products/:id/edit" element={guard(<ProductForm />, ['farmer'])} />

          <Route path="admin" element={guard(<AdminPanel />, ['admin'])} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
