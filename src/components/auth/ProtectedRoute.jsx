import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingScreen from '../common/LoadingScreen.jsx';
import { useAuthStore } from '../../store/authStore.js';

export default function ProtectedRoute() {
  const { user, loading } = useAuthStore();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
