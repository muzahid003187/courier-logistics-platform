import { Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import PublicLayout from '../layouts/PublicLayout';
import AdminCouriersPage from '../pages/admin/AdminCouriersPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import ForgotPasswordPage from '../pages/public/ForgotPasswordPage';
import HomePage from '../pages/public/HomePage';
import LoginPage from '../pages/public/LoginPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import ResetPasswordPage from '../pages/public/ResetPasswordPage';
import SignupPage from '../pages/public/SignupPage';
import TrackPage from '../pages/public/TrackPage';
import UnauthorizedPage from '../pages/public/UnauthorizedPage';
import CreateShipmentPage from '../pages/shared/CreateShipmentPage';
import EditShipmentPage from '../pages/shared/EditShipmentPage';
import ProfilePage from '../pages/shared/ProfilePage';
import ShipmentDetailPage from '../pages/shared/ShipmentDetailPage';
import ShipmentsListPage from '../pages/shared/ShipmentsListPage';
import UserDashboardPage from '../pages/user/UserDashboardPage';
import GuestRoute from './GuestRoute';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Guest-only Auth Routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Allow reset password even if visiting from link while logged in */}
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Authenticated Customer Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout mode="user" />}>
          <Route path="/dashboard" element={<UserDashboardPage />} />
          <Route path="/shipments" element={<ShipmentsListPage isAdmin={false} />} />
          <Route path="/shipments/new" element={<CreateShipmentPage isAdmin={false} />} />
          <Route path="/shipments/:id" element={<ShipmentDetailPage isAdmin={false} />} />
          <Route path="/shipments/:id/edit" element={<EditShipmentPage isAdmin={false} />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* Admin-Only Routes */}
        <Route element={<RoleRoute allowedRoles={['admin']} />}>
          <Route element={<DashboardLayout mode="admin" />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/shipments" element={<ShipmentsListPage isAdmin />} />
            <Route path="/admin/shipments/new" element={<CreateShipmentPage isAdmin />} />
            <Route path="/admin/shipments/:id" element={<ShipmentDetailPage isAdmin />} />
            <Route path="/admin/shipments/:id/edit" element={<EditShipmentPage isAdmin />} />
            <Route path="/admin/couriers" element={<AdminCouriersPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback 404 */}
      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
