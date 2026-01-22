import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton, Badge } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MessageIcon from '@mui/icons-material/Message';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
import tokenService from '../../utils/tokenService';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const user = tokenService.getUser();
  const isAuthenticated = tokenService.isAuthenticated();

  const handleLogout = () => {
    tokenService.clearAuth();
    navigate(ROUTES.LOGIN);
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ cursor: 'pointer', mr: 4 }}
          onClick={() => navigate(ROUTES.HOME)}
        >
          Work2Wish
        </Typography>

        {/* Navigation Menu */}
        <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, gap: 1 }}>
          <Button color="inherit" onClick={() => navigate(ROUTES.HOME)}>
            Home
          </Button>
          <Button color="inherit" onClick={() => navigate('/about')}>
            About
          </Button>
          <Button color="inherit" onClick={() => navigate('/join-employee')}>
            Join as Employee
          </Button>
          <Button color="inherit" onClick={() => navigate('/join-employer')}>
            Join as Employer
          </Button>
          <Button color="inherit" onClick={() => navigate('/contact')}>
            Contact
          </Button>
        </Box>

        {isAuthenticated ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton color="inherit" onClick={() => navigate(ROUTES.MESSAGES)}>
              <Badge badgeContent={0} color="error">
                <MessageIcon />
              </Badge>
            </IconButton>

            <IconButton color="inherit" onClick={() => navigate(ROUTES.NOTIFICATIONS)}>
              <Badge badgeContent={0} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>

            <Button color="inherit" onClick={() => navigate(ROUTES.DASHBOARD)}>
              Dashboard
            </Button>

            <Button color="inherit" onClick={() => navigate(ROUTES.PROFILE)}>
              {user?.profile.firstName}
            </Button>

            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button color="inherit" onClick={() => navigate(ROUTES.LOGIN)}>
              Login
            </Button>
            <Button
              variant="outlined"
              sx={{ color: 'white', borderColor: 'white' }}
              onClick={() => navigate(ROUTES.REGISTER)}
            >
              Register
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
