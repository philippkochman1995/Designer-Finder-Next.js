import { Navigate } from 'react-router-dom';
import { SEO } from '@/components/SEO';

export default function Dashboard() {
  // Redirect to profile editor by default
  return (
    <>
      <SEO title="Dashboard" noIndex />
      <Navigate to="/dashboard/profil" replace />
    </>
  );
}
