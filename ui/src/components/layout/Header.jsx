import React, { useEffect, useState } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Menu, MenuItem, Box, Avatar, Chip, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';

const Header = ({ onLogout }) => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [profileData, setProfileData] = useState(null);
  const [profileImage, setProfileImage] = useState(null);

  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  // Fetch profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      if (!user?.username && !user?.Name) return;

      try {
        const username = user?.username || user?.Name;
        const response = await api.get(`/api/profile?username=${username}`);

        const result = response.data;
        const profile = result.data?.[0];

        if (profile) {
          setProfileData(profile);

          // Convert image buffer to base64
          if (profile.Image && profile.Image.type === 'Buffer' && profile.Image.data) {
            try {
              const chunks = [];
              const data = profile.Image.data;
              const chunkSize = 8192;

              for (let i = 0; i < data.length; i += chunkSize) {
                chunks.push(String.fromCharCode.apply(null, data.slice(i, i + chunkSize)));
              }

              const base64String = btoa(chunks.join(''));
              setProfileImage(`data:image/jpeg;base64,${base64String}`);
            } catch (imgError) {
              console.error('Image conversion error:', imgError);
              setProfileImage(null);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching profile data:', error);
      }
    };

    if (isAuthenticated && user) {
      fetchProfileData();
    }
  }, [user, isAuthenticated]);

  // Handle logout
  const handleLogout = async () => {
    try {
      handleClose();
      console.log('Logout initiated...');

      // Call logout function from auth context
      await logout();
      console.log('Logout completed');

      // Call onLogout prop if provided
      if (onLogout) {
        onLogout();
      }

      // Force navigation to login page
      navigate('/login', { replace: true });
      console.log('Redirected to login page');
    } catch (error) {
      console.error('Logout error:', error);

      // Even if logout fails, still redirect to login
      navigate('/login', { replace: true });
    }
  };

  // Navigate to ReportDocument
  const navigateToReportDocument = () => {
    navigate('/reports/ReportManualInterestPostingDtls');
  };

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyPress = (event) => {
      // Check for Ctrl+D (or Cmd+D on Mac) to navigate to ReportDocument
      if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
        event.preventDefault();
        navigate('/reports/ReportDocument');
      }
    };

    // Add event listener
    document.addEventListener('keydown', handleKeyPress);

    // Cleanup event listener on component unmount
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [navigate]);

  return (
    <AppBar
      position="static"
      sx={{
        backgroundColor: '#075e54',
        width: '100vw',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        borderBottom: '1px solid #ddd'
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: 4, display: 'flex', justifyContent: 'space-between' }}>
        {/* Left side: Document Intelligence */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
          <Typography variant="h6" sx={{
            fontWeight: 500,
            color: '#fff',
            fontSize: '1.25rem',
            letterSpacing: 1,
            textShadow: '1px 1px 2px rgba(0, 75, 135, 0.5)',
            fontFamily: '"Roboto", "Arial", sans-serif',
            ml: 2
          }}>
            Document Intelligence
          </Typography>
        </Box>

        {/* Center: Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
          <img src="/Logo.png" alt="Logo" style={{ width: 320, height: 57 }} />
        </Box>

        {/* Right side: Shortcut Key Section and User */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'flex-end' }}>
          <Chip
            icon={<DescriptionIcon />}
            label="DocumentSearch"
            onClick={() => navigate('/reports/ReportDocument')}
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                boxShadow: '0 2px 8px rgba(255, 255, 255, 0.2)',
                transform: 'translateY(-1px)'
              },
              '&:active': {
                transform: 'translateY(0)',
                backgroundColor: 'rgba(255, 255, 255, 0.35)'
              }
            }}
            title="Click to go to Document Search"
          />

          <Chip
            icon={<DescriptionIcon />}
            label="DataObjectReport"
            onClick={navigateToReportDocument}
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                boxShadow: '0 2px 8px rgba(255, 255, 255, 0.2)',
                transform: 'translateY(-1px)'
              },
              '&:active': {
                transform: 'translateY(0)',
                backgroundColor: 'rgba(255, 255, 255, 0.35)'
              }
            }}
            title="Click or press Ctrl+D to go to Data Object Report"
          />

          {/* User Section */}
          {isAuthenticated && user && (
            <Typography
              variant="body2"
              sx={{
                color: '#fff',
                fontWeight: 500,
                display: { xs: 'none', sm: 'block' }
              }}
            >
              Welcome, {user.username}
            </Typography>
          )}

          <IconButton
            onClick={handleMenu}
            sx={{
              p: 0,
              border: '2px solid rgba(255, 255, 255, 0.3)',
              '&:hover': {
                border: '2px solid rgba(255, 255, 255, 0.6)',
              }
            }}
          >
            <Avatar
              src={profileImage || "/poruvai.jpg"}
              alt={user?.username || "Profile"}
              sx={{
                width: 40,
                height: 40,
                cursor: 'pointer'
              }}
            >
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          PaperProps={{
            sx: {
              mt: 1.5,
              minWidth: 200,
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
              borderRadius: 2
            }
          }}
        >
          {isAuthenticated && user && (
            <>
              <Box sx={{ px: 2, py: 1.5, textAlign: 'center' }}>
                <Avatar
                  src={profileImage || "/poruvai.jpg"}
                  alt={user?.username || "Profile"}
                  sx={{
                    width: 60,
                    height: 60,
                    margin: '0 auto',
                    mb: 1,
                    border: '3px solid #1e40af'
                  }}
                >
                  {(profileData?.Emp_Name || user?.username)?.charAt(0).toUpperCase() || 'U'}
                </Avatar>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {profileData?.Emp_Name || user.username || user.Name}
                </Typography>
                {user.role && (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {user.role}
                  </Typography>
                )}
              </Box>
              <Divider />
            </>
          )}

          <MenuItem
            onClick={() => {
              handleClose();
              navigate('/my-page');
            }}
            sx={{ py: 1.5 }}
          >
            <PersonIcon sx={{ mr: 1.5, color: '#1e40af' }} />
            My Page
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleClose();
              navigate('/reports/ReportDocument');
            }}
            sx={{ py: 1.5 }}
          >
            <DescriptionIcon sx={{ mr: 1.5, color: '#1e40af' }} />
            DocumentSearch
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleClose();
              navigate('/my-workreport');
            }}
            sx={{ py: 1.5 }}
          >
            <AssessmentIcon sx={{ mr: 1.5, color: '#1e40af' }} />
            My Workreport
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleClose();
              navigate('/reports/ReportUserOperatorChang');
            }}
            sx={{ py: 1.5 }}
          >
            <SettingsIcon sx={{ mr: 1.5, color: '#1e40af' }} />
            Account Settings
          </MenuItem>

          <MenuItem
            onClick={() => {
              handleClose();
              navigate('/approved');
            }}
            sx={{ py: 1.5 }}
          >
            <CheckCircleIcon sx={{ mr: 1.5, color: '#1e40af' }} />
            Approved
          </MenuItem>

          <Divider />

          <MenuItem
            onClick={handleLogout}
            sx={{
              py: 1.5,
              color: '#d32f2f',
              '&:hover': {
                backgroundColor: '#ffebee',
                color: '#c62828'
              }
            }}
          >
            <LogoutIcon sx={{ mr: 1.5 }} />
            Sign Out
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
