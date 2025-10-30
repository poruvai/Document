import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Avatar,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import api from '../services/api';

function Dashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

  // Modal state
  const [openModal, setOpenModal] = useState(false);
  const [selectedUserName, setSelectedUserName] = useState('');
  const [userDetails, setUserDetails] = useState(null);
  const [reports, setReports] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [reportsPage, setReportsPage] = useState(1);
  const itemsPerPage = 5; // Show 5 reports per page

  // Debounce search term for better performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch users list on mount - exec [dbo].[sp_SelectUser] '1', '3'
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        console.log('🔵 Starting to fetch users...');
        setLoading(true);
        const response = await api.get('/api/dashboard/chats');

        console.log('🔵 Response status:', response.status);

        const result = response.data;
        console.log('🔵 API Result:', result);

        if (result.success) {
          const usersData = result.data || [];
          console.log('📊 Total users received:', usersData.length);
          console.log('📊 First user from DB:', usersData[0]);

          // Map users data
          const processedUsers = usersData.map((userData, index) => ({
            id: index + 1,
            name: userData.Name || 'Unknown',
            taskNumber: userData.OpenRequirementCount || 0
          }));

          console.log('✅ Processed users:', processedUsers);
          setUsers(processedUsers);
        } else {
          console.error('❌ API returned success=false:', result.message);
          setError(result.message || 'Failed to load users');
        }
      } catch (error) {
        console.error('❌ Error fetching users:', error);
        setError('Failed to load users data');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Fetch user details and reports using Name - Optimized with parallel calls
  const fetchUserDetails = useCallback(async (name) => {
    try {
      setLoadingDetails(true);

      // Parallel API calls for better performance
      const [detailsResult, reportsResult] = await Promise.all([
        api.get(`/api/dashboard/user-details?name=${encodeURIComponent(name)}`),
        api.get(`/api/dashboard/user-reports?name=${encodeURIComponent(name)}`)
      ]);

      if (detailsResult.data.success && detailsResult.data.data) {
        setUserDetails(detailsResult.data.data);
      }

      if (reportsResult.data.success) {
        setReports(reportsResult.data.data || []);
      }

    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  // Handle View button click
  const handleView = useCallback((userName) => {
    console.log('View clicked for Name:', userName);
    setSelectedUserName(userName);
    setOpenModal(true);
    setReportsPage(1); // Reset to first page when opening modal
    fetchUserDetails(userName);
  }, [fetchUserDetails]);

  const handleCloseModal = useCallback(() => {
    setOpenModal(false);
    setSelectedUserName('');
    setUserDetails(null);
    setReports([]);
    setReportsPage(1);
  }, []);

  // Memoize filtered users with debounced search
  const filteredUsers = useMemo(() => {
    if (!debouncedSearchTerm) return users;

    const lowerSearch = debouncedSearchTerm.toLowerCase();
    return users.filter(user =>
      user.name.toLowerCase().includes(lowerSearch)
    );
  }, [users, debouncedSearchTerm]);

  // Memoize paginated reports
  const paginatedReports = useMemo(() => {
    const startIndex = (reportsPage - 1) * itemsPerPage;
    return reports.slice(startIndex, startIndex + itemsPerPage);
  }, [reports, reportsPage, itemsPerPage]);

  const totalReportsPages = useMemo(() =>
    Math.ceil(reports.length / itemsPerPage),
    [reports.length, itemsPerPage]
  );

  // Memoized UserCard component
  const UserCard = React.memo(({ user, onView }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid #f0f0f0',
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: '#f5f5f5'
        }
      }}
    >
      <Avatar
        sx={{
          width: 50,
          height: 50,
          backgroundColor: '#25d366',
          fontSize: '20px',
          fontWeight: 600,
          mr: 2
        }}
      >
        {user.name.charAt(0).toUpperCase()}
      </Avatar>

      <Box sx={{ flex: 1 }}>
        <Typography sx={{ fontWeight: 400, fontSize: '16px', color: '#000', mb: 0.5 }}>
          {user.name}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {user.taskNumber > 0 && (
            <NotificationsIcon sx={{ fontSize: '16px', color: '#f44336' }} />
          )}
          <Typography sx={{
            fontSize: '14px',
            color: user.taskNumber > 0 ? '#f44336' : '#667781',
            fontWeight: 400
          }}>
            Tasks: {user.taskNumber}
          </Typography>
        </Box>
      </Box>

      <Box
        onClick={() => onView(user.name)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 40,
          height: 40,
          borderRadius: '50%',
          backgroundColor: '#e8f5e9',
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': {
            backgroundColor: '#25d366',
            '& svg': {
              color: 'white'
            }
          }
        }}
      >
        <VisibilityIcon sx={{ color: '#25d366', fontSize: 20 }} />
      </Box>
    </Box>
  ));

  // Memoized ReportCard component
  const ReportCard = React.memo(({ report, index }) => (
    <Box
      sx={{
        padding: 3,
        border: '1px solid #ddd',
        borderRadius: 2,
        backgroundColor: '#fff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'all 0.2s',
        '&:hover': {
          backgroundColor: '#f9f9f9',
          transform: 'translateX(4px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          borderColor: '#075e54'
        }
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#075e54', borderBottom: '2px solid #075e54', pb: 1 }}>
        {report.RefNo || `Ref ${index + 1}`}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            CustomerName:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.CustomerName || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Registered Date:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report['Registred Date'] || report.RegistredDate || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Screen:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Screen || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Components:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Components || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Description:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Descritpion || report.Description || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Reporter:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Reporter || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Assignee:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Assignee || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            AssignedTo:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.AssignedTo || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            DevelopmentStatus:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.DevelopmentStarus || report.DevelopmentStatus || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Status:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Status || 'N/A'}
          </Typography>
        </Box>

        <Box>
          <Typography component="span" sx={{ fontWeight: 400, color: '#333', mr: 1 }}>
            Remarks:
          </Typography>
          <Typography component="span" sx={{ color: '#666' }}>
            {report.Remarks || 'N/A'}
          </Typography>
        </Box>
      </Box>
    </Box>
  ));

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100vh', backgroundColor: '#f0f2f5', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{
        backgroundColor: '#1976d2',
        color: 'white',
        padding: '16px 20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>


        {/* Search Bar */}
        <TextField
          fullWidth
          size="small"
          placeholder="Search users by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'white' }} />
              </InputAdornment>
            ),
            sx: {
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.3)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255, 255, 255, 0.5)',
              },
              '& input::placeholder': {
                color: 'rgba(255, 255, 255, 0.7)',
                opacity: 1,
              }
            }
          }}
        />
      </Box>

      {/* WhatsApp-style Chat List */}
      <Box sx={{
        flex: 1,
        overflowY: 'auto',
        backgroundColor: '#fff'
      }}>
        {filteredUsers.map((user) => (
          <UserCard key={user.id} user={user} onView={handleView} />
        ))}
      </Box>

      {/* Report Modal */}
      <Dialog
        open={openModal}
        onClose={handleCloseModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#075e54',
          color: 'white'
        }}>
          <Typography variant="h6">User Details - {selectedUserName}</Typography>
          <IconButton onClick={handleCloseModal} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ mt: 2 }}>
          {loadingDetails ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : userDetails ? (
            <Box>
              {/* Rounded Image from exec [dbo].[sp_SelectUser] @name, '2' */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                <Avatar
                  src={userDetails.Image ? `data:image/jpeg;base64,${userDetails.Image}` : undefined}
                  sx={{
                    width: 120,
                    height: 120,
                    mb: 2,
                    backgroundColor: '#25d366',
                    fontSize: '48px',
                    fontWeight: 600,
                    border: '4px solid #075e54'
                  }}
                >
                  {userDetails.Name?.charAt(0).toUpperCase()}
                </Avatar>
              </Box>

              {/* User Details List from exec [dbo].[sp_SelectUser] @name, '2' */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 600 }}>
                  User Information
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#666', fontWeight: 400 }}>
                      Name:
                    </Typography>
                    <Typography variant="body1">
                      {userDetails.Name || 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#666', fontWeight: 400 }}>
                      User_Mobile:
                    </Typography>
                    <Typography variant="body1">
                      {userDetails.User_Mobile || userDetails.Mobile || 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#666', fontWeight: 400 }}>
                      User_Email:
                    </Typography>
                    <Typography variant="body1">
                      {userDetails.User_Email || userDetails.Email || 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ color: '#666', fontWeight: 400 }}>
                      Description:
                    </Typography>
                    <Typography variant="body1">
                      {userDetails.Description || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Instagram-style Scrolling Reports from exec [dbo].[RequireDetails_Sp] @Name, 'C', 1 */}
              <Box sx={{ mt: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ color: '#075e54', fontWeight: 600 }}>
                    Reports
                  </Typography>
                  {totalReportsPages > 1 && (
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      Page {reportsPage} of {totalReportsPages}
                    </Typography>
                  )}
                </Box>
                <Box sx={{
                  maxHeight: '400px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  pr: 1,
                  '&::-webkit-scrollbar': {
                    width: '8px',
                  },
                  '&::-webkit-scrollbar-track': {
                    backgroundColor: '#f1f1f1',
                    borderRadius: '10px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#888',
                    borderRadius: '10px',
                    '&:hover': {
                      backgroundColor: '#555',
                    }
                  }
                }}>
                  {paginatedReports.map((report, index) => (
                    <ReportCard
                      key={report.RefNo || index}
                      report={report}
                      index={(reportsPage - 1) * itemsPerPage + index}
                    />
                  ))}
                  {reports.length === 0 && (
                    <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                      No reports available
                    </Typography>
                  )}
                </Box>

                {/* Pagination Controls */}
                {totalReportsPages > 1 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
                    <Button
                      size="small"
                      onClick={() => setReportsPage(prev => Math.max(1, prev - 1))}
                      disabled={reportsPage === 1}
                      sx={{
                        minWidth: '80px',
                        backgroundColor: reportsPage === 1 ? '#e0e0e0' : '#075e54',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: reportsPage === 1 ? '#e0e0e0' : '#064d44'
                        },
                        '&:disabled': {
                          backgroundColor: '#e0e0e0',
                          color: '#999'
                        }
                      }}
                    >
                      ← Previous
                    </Button>
                    <Button
                      size="small"
                      onClick={() => setReportsPage(prev => Math.min(totalReportsPages, prev + 1))}
                      disabled={reportsPage === totalReportsPages}
                      sx={{
                        minWidth: '80px',
                        backgroundColor: reportsPage === totalReportsPages ? '#e0e0e0' : '#075e54',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: reportsPage === totalReportsPages ? '#e0e0e0' : '#064d44'
                        },
                        '&:disabled': {
                          backgroundColor: '#e0e0e0',
                          color: '#999'
                        }
                      }}
                    >
                      Next →
                    </Button>
                  </Box>
                )}
              </Box>
            </Box>
          ) : (
            <Typography>No user details available</Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseModal} variant="contained" sx={{ backgroundColor: '#075e54' }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Dashboard;
