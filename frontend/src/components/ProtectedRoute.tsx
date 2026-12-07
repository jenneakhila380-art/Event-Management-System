import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getAuthUser, isAuthenticatedUser } from '../utils/auth';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: string[];
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  redirectTo,
}) => {
  const location = useLocation();
  const loggedIn = isAuthenticatedUser();
  const user = getAuthUser();

  if (!loggedIn || !user) {
    const loginPath =
      redirectTo || (allowedRoles?.includes('admin') && allowedRoles.length === 1 ? '/admin-login' : '/login');
    return (
      <Navigate
        to={loginPath}
        replace
        state={{
          from: location.pathname,
          message: 'Please log in to access this page.',
        }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/events" replace />;
  }

  return children;
};
