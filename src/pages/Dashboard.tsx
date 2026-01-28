import { Navigate } from 'react-router-dom';

export default function Dashboard() {
  // Redirect to profile editor by default
  return <Navigate to="/dashboard/profil" replace />;
}
