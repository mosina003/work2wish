import React from 'react';
import { Navigate } from 'react-router-dom';
import { ROUTES, USER_TYPES } from '../../config/constants';
import tokenService from '../../utils/tokenService';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: (typeof USER_TYPES)[keyof typeof USER_TYPES];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const isAuthenticated = tokenService.isAuthenticated();
  const user = tokenService.getUser();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (requiredRole && user?.userType !== requiredRole) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
