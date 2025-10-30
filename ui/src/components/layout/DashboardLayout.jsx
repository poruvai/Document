import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, CssBaseline } from '@mui/material';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  // Hide sidebar for ReportManualInterestPostingDtls
  const hideSidebar = location.pathname === '/reports/ReportManualInterestPostingDtls';

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      height: '100vh',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden'
    }}>
      <CssBaseline />

      {/* Header - Fixed height */}
      <Box sx={{ flexShrink: 0 }}>
        <Header onLogout={() => { }} />
      </Box>

      {/* Main content area - Flexible */}
      <Box sx={{
        display: 'flex',
        flex: 1,
        overflow: 'hidden',
        position: 'relative'
      }}>
        {!hideSidebar && <Sidebar open={sidebarOpen} toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />}
        <Box
          component="main"
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          <Box sx={{
            flex: 1,
            p: hideSidebar ? 0 : 3,
            overflow: 'auto',
            height: '100%'
          }}>
            {children}
          </Box>
        </Box>
      </Box>

      {/* Footer - Fixed height */}
      {!hideSidebar && (
        <Box sx={{ flexShrink: 0 }}>
          <Footer />
        </Box>
      )}
    </Box>
  );
};

export default DashboardLayout;
