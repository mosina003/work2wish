import React from 'react';
import { useNavigate } from 'react-router-dom';
import tokenService from '../utils/tokenService';
import EmployeeProfile from './EmployeeProfile';
import EmployerProfile from './EmployerProfile';

const Profile: React.FC = () => {
  const user = tokenService.getUser();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  // Render the appropriate profile based on user type
  if (user.userType === 'employee') {
    return <EmployeeProfile />;
  } else if (user.userType === 'employer') {
    return <EmployerProfile />;
  }

  return null;
};

export default Profile;
