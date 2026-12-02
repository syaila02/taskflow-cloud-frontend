import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Spinner } from '@/components/ui/Spinner';

export interface ProtectedRouteProps {
  children?: React.ReactNode;
  redirectPath?: string;
  /** Izinkan akses preview saat pengembangan (default: false) */
  allowPreview?: boolean;
}

/**
 * Komponen pelindung rute privat berbasis session AuthContext.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  redirectPath = '/login',
  allowPreview = false,
}) => {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();

  // Tampilkan loading screen bersih saat memvalidasi sesi awal
  if (isLoading) {
    return (
      <div className="min-h-screen bg-flow-canvas flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" />
        <p className="text-xs text-flow-muted font-medium">Memuat workspace...</p>
      </div>
    );
  }

  // Hanya izinkan akses ke workspace jika terautentikasi (atau bypass eksplisit)
  if (allowPreview || isAuthenticated) {
    return children ? <>{children}</> : <Outlet />;
  }

  return <Navigate to={redirectPath} state={{ from: location }} replace />;
};
