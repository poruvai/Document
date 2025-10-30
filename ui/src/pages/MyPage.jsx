import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    CircularProgress,
    Avatar,
    IconButton,
    Modal,
    TextField,
    Button,
    Select,
    MenuItem,
    FormControl,
    InputLabel
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

function MyPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [userProfile, setUserProfile] = useState(null);
    const [assignedReports, setAssignedReports] = useState([]);
    const [createdReports, setCreatedReports] = useState([]);
    const [assignedPage, setAssignedPage] = useState(1);
    const [createdPage, setCreatedPage] = useState(1);
    const itemsPerPage = 10; // Show 10 reports per page

    // Modal state for update
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [updateFormData, setUpdateFormData] = useState({
        refNo: 0,
        status: '',
        developmentStatus: '',
        remarks: ''
    });
    const [updateLoading, setUpdateLoading] = useState(false);
    const [updateError, setUpdateError] = useState('');

    // Fetch data function to reuse
    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const username = user?.username || user?.Name;

            if (!username) {
                console.error('No username found');
                return;
            }

            // Fetch all data in parallel for better performance
            const [profileData, assignedData, createdData] = await Promise.all([
                api.get(`/api/mypage/profile?user=${encodeURIComponent(username)}`).then(res => res.data),
                api.get(`/api/mypage/assigned?user=${encodeURIComponent(username)}`).then(res => res.data),
                api.get(`/api/mypage/created?user=${encodeURIComponent(username)}`).then(res => res.data)
            ]);

            if (profileData.success) {
                console.log('User profile data:', profileData.data);
                console.log('Image field:', profileData.data?.Image);
                setUserProfile(profileData.data);
            }

            if (assignedData.success) {
                setAssignedReports(assignedData.data || []);
            }

            if (createdData.success) {
                setCreatedReports(createdData.data || []);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleClose = useCallback(() => {
        navigate('/');
    }, [navigate]);

    // Handle RefNo click to open update modal
    const handleRefNoClick = useCallback((report) => {
        console.log('RefNo clicked:', report);
        setUpdateFormData({
            refNo: report.RefNo || '',
            status: report.Status || '',
            developmentStatus: report.DevelopmentStarus || report.DevelopmentStatus || '',
            remarks: report.Remarks || ''
        });
        setUpdateError('');
        setShowUpdateModal(true);
    }, []);

    // Handle modal close
    const handleModalClose = () => {
        setShowUpdateModal(false);
        setUpdateFormData({
            refNo: 0,
            status: '',
            developmentStatus: '',
            remarks: ''
        });
        setUpdateError('');
    };

    // Handle form input change
    const handleInputChange = (field, value) => {
        setUpdateFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Handle update submit
    const handleUpdateSubmit = async () => {
        setUpdateError('');

        // Validate required fields
        if (!updateFormData.status) {
            setUpdateError('Status is required');
            return;
        }

        setUpdateLoading(true);

        try {
            console.log('Submitting update:', updateFormData);

            const response = await fetch('/api/requpdate/update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                },
                body: JSON.stringify({
                    refNo: updateFormData.refNo,
                    status: updateFormData.status,
                    developmentStatus: updateFormData.developmentStatus,
                    remarks: updateFormData.remarks
                })
            });

            const result = await response.json();
            console.log('Update response:', result);

            if (!response.ok) {
                throw new Error(result.message || 'Failed to update requirement');
            }

            // Success - refresh data and close modal
            alert('Requirement updated successfully!');
            handleModalClose();

            // Refresh all data
            await fetchData();

        } catch (error) {
            console.error('Update error:', error);
            setUpdateError(error.message || 'Failed to update requirement');
        } finally {
            setUpdateLoading(false);
        }
    };

    // Helper function to format image source
    const getImageSrc = useCallback((imageData) => {
        if (!imageData) return null;

        // If image already has data:image prefix, return as is
        if (imageData.startsWith('data:image')) {
            return imageData;
        }

        // If it's base64 without prefix, add it
        return `data:image/jpeg;base64,${imageData}`;
    }, []);

    // Memoize paginated data
    const paginatedAssignedReports = useMemo(() => {
        const startIndex = (assignedPage - 1) * itemsPerPage;
        return assignedReports.slice(startIndex, startIndex + itemsPerPage);
    }, [assignedReports, assignedPage, itemsPerPage]);

    const paginatedCreatedReports = useMemo(() => {
        const startIndex = (createdPage - 1) * itemsPerPage;
        return createdReports.slice(startIndex, startIndex + itemsPerPage);
    }, [createdReports, createdPage, itemsPerPage]);

    const assignedTotalPages = useMemo(() =>
        Math.ceil(assignedReports.length / itemsPerPage),
        [assignedReports.length, itemsPerPage]
    );

    const createdTotalPages = useMemo(() =>
        Math.ceil(createdReports.length / itemsPerPage),
        [createdReports.length, itemsPerPage]
    );

    // Memoized ReportCard component to prevent unnecessary re-renders
    const ReportCard = React.memo(({ report, index, onRefNoClick }) => (
        <Box
            sx={{
                marginBottom: 2,
                padding: 2,
                border: '1px solid #ddd',
                borderRadius: 2,
                backgroundColor: '#f9f9f9',
                transition: 'all 0.2s',
                '&:hover': {
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    transform: 'translateY(-2px)',
                    borderColor: '#075e54'
                }
            }}
        >
            <Typography
                variant="h6"
                onClick={() => onRefNoClick && onRefNoClick(report)}
                sx={{
                    fontWeight: 600,
                    color: '#1976d2',
                    borderBottom: '2px solid #075e54',
                    paddingBottom: 1,
                    marginBottom: 2,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    '&:hover': {
                        color: '#064d44'
                    }
                }}
            >
                {report.RefNo || `Ref ${index + 1}`}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2">
                    <strong>CustomerName:</strong> {report.CustomerName || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Registered Date:</strong> {report['Registred Date'] || report.RegistredDate || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Screen:</strong> {report.Screen || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Components:</strong> {report.Components || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Description:</strong> {report.Descritpion || report.Description || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Reporter:</strong> {report.Reporter || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Assignee:</strong> {report.Assignee || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>AssignedTo:</strong> {report.AssignedTo || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>DevelopmentStatus:</strong> {report.DevelopmentStarus || report.DevelopmentStatus || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Status:</strong> {report.Status || 'N/A'}
                </Typography>
                <Typography variant="body2">
                    <strong>Remarks:</strong> {report.Remarks || 'N/A'}
                </Typography>
            </Box>
        </Box>
    ));

    // Pagination controls component
    const PaginationControls = React.memo(({ currentPage, totalPages, onPageChange }) => {
        if (totalPages <= 1) return null;

        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: 2,
                borderTop: '1px solid #e0e0e0',
                backgroundColor: '#fafafa'
            }}>
                <Typography variant="caption" sx={{ color: '#666' }}>
                    Page {currentPage} of {totalPages}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                        size="small"
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        sx={{
                            backgroundColor: currentPage === 1 ? '#e0e0e0' : '#075e54',
                            color: 'white',
                            '&:hover': {
                                backgroundColor: currentPage === 1 ? '#e0e0e0' : '#064d44'
                            },
                            '&:disabled': {
                                backgroundColor: '#e0e0e0',
                                color: '#999'
                            },
                            fontSize: '0.75rem',
                            padding: '4px 12px'
                        }}
                    >
                        ← Prev
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        sx={{
                            backgroundColor: currentPage === totalPages ? '#e0e0e0' : '#1976d2',
                            color: 'white',
                            '&:hover': {
                                backgroundColor: currentPage === totalPages ? '#e0e0e0' : '#064d44'
                            },
                            '&:disabled': {
                                backgroundColor: '#e0e0e0',
                                color: '#999'
                            },
                            fontSize: '0.75rem',
                            padding: '4px 12px'
                        }}
                    >
                        Next →
                    </IconButton>
                </Box>
            </Box>
        );
    });

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f0f2f5' }}>
            {/* Top Section - 30% height */}
            <Box sx={{
                width: '100%',
                height: '25%',
                backgroundColor: '#1976d2',
                display: 'flex',
                alignItems: 'center',
                padding: '20px',
                position: 'relative',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
                {/* Close Button */}
                <IconButton
                    onClick={handleClose}
                    sx={{
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        '&:hover': {
                            backgroundColor: 'rgba(255,255,255,0.3)',
                        }
                    }}
                >
                    <CloseIcon />
                </IconButton>

                {/* Rounded Image */}
                <Avatar
                    src={getImageSrc(userProfile?.Image)}
                    sx={{
                        width: 150,
                        height: 150,
                        border: '5px solid white',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
                        fontSize: '60px',
                        fontWeight: 600,
                        backgroundColor: '#25d366',
                        mr: 4
                    }}
                >
                    {userProfile?.Name?.charAt(0).toUpperCase()}
                </Avatar>

                {/* User Details */}
                <Box sx={{ color: 'white', flex: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
                        {userProfile?.Name || 'User Profile'}
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                        <Box>
                            <Typography variant="subtitle2" sx={{ opacity: 0.8 }}>Mobile:</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                {userProfile?.User_Mobile || userProfile?.Mobile || 'N/A'}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" sx={{ opacity: 0.8 }}>Email:</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                {userProfile?.User_Email || userProfile?.Email || 'N/A'}
                            </Typography>
                        </Box>
                        <Box sx={{ gridColumn: '1 / -1' }}>
                            <Typography variant="subtitle2" sx={{ opacity: 0.8 }}>Description:</Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                {userProfile?.Description || 'N/A'}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* Bottom Section - 70% height - Two columns */}
            <Box sx={{
                width: '100%',
                height: '75%',
                display: 'flex',
                gap: 2,
                padding: 2
            }}>
                {/* Left Side - Assigned Reports (A) - 50% width */}
                <Box sx={{
                    width: '50%',
                    height: '100%',
                    backgroundColor: '#fff',
                    borderRadius: 2,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <Typography variant="h6" sx={{
                        padding: 2,
                        backgroundColor: '#1976d2',
                        color: 'white',
                        fontWeight: 600
                    }}>
                        Assigned Reports
                    </Typography>

                    {/* Scrollable Reports */}
                    <Box sx={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: 2,
                        '&::-webkit-scrollbar': {
                            width: '8px',
                        },
                        '&::-webkit-scrollbar-track': {
                            backgroundColor: '#f1f1f1',
                        },
                        '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#888',
                            borderRadius: '4px',
                            '&:hover': {
                                backgroundColor: '#555',
                            }
                        }
                    }}>
                        {assignedReports.length > 0 ? (
                            paginatedAssignedReports.map((report, index) => (
                                <ReportCard
                                    key={report.RefNo || index}
                                    report={report}
                                    index={(assignedPage - 1) * itemsPerPage + index}
                                    onRefNoClick={handleRefNoClick}
                                />
                            ))
                        ) : (
                            <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                                No assigned reports
                            </Typography>
                        )}
                    </Box>

                    <PaginationControls
                        currentPage={assignedPage}
                        totalPages={assignedTotalPages}
                        onPageChange={setAssignedPage}
                    />
                </Box>

                {/* Right Side - Created Reports (C) - 50% width */}
                <Box sx={{
                    width: '50%',
                    height: '100%',
                    backgroundColor: '#fff',
                    borderRadius: 2,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <Typography variant="h6" sx={{
                        padding: 2,
                        backgroundColor: '#1976d2',
                        color: 'white',
                        fontWeight: 600
                    }}>
                        Completed Reports
                    </Typography>

                    {/* Scrollable Reports */}
                    <Box sx={{
                        flex: 1,
                        overflowY: 'auto',
                        padding: 2,
                        '&::-webkit-scrollbar': {
                            width: '8px',
                        },
                        '&::-webkit-scrollbar-track': {
                            backgroundColor: '#f1f1f1',
                        },
                        '&::-webkit-scrollbar-thumb': {
                            backgroundColor: '#888',
                            borderRadius: '4px',
                            '&:hover': {
                                backgroundColor: '#555',
                            }
                        }
                    }}>
                        {createdReports.length > 0 ? (
                            paginatedCreatedReports.map((report, index) => (
                                <ReportCard
                                    key={report.RefNo || index}
                                    report={report}
                                    index={(createdPage - 1) * itemsPerPage + index}
                                />
                            ))
                        ) : (
                            <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                                No created reports
                            </Typography>
                        )}
                    </Box>

                    <PaginationControls
                        currentPage={createdPage}
                        totalPages={createdTotalPages}
                        onPageChange={setCreatedPage}
                    />
                </Box>
            </Box>

            {/* Update Modal */}
            <Modal
                open={showUpdateModal}
                onClose={handleModalClose}
                aria-labelledby="update-modal-title"
            >
                <Box sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 500,
                    bgcolor: 'background.paper',
                    boxShadow: 24,
                    borderRadius: 2,
                    p: 4,
                }}>
                    <Typography id="update-modal-title" variant="h6" component="h2" sx={{ mb: 3, color: '#075e54', fontWeight: 600 }}>
                        Update Requirement
                    </Typography>

                    {/* Error Message */}
                    {updateError && (
                        <Box sx={{
                            backgroundColor: '#ffebee',
                            color: '#c62828',
                            padding: '10px 12px',
                            borderRadius: '4px',
                            marginBottom: '16px',
                            border: '1px solid #ef9a9a',
                            fontSize: '14px'
                        }}>
                            {updateError}
                        </Box>
                    )}

                    {/* RefNo (Read-only) */}
                    <TextField
                        fullWidth
                        label="RefNo"
                        value={updateFormData.refNo}
                        InputProps={{
                            readOnly: true,
                        }}
                        sx={{ mb: 2, backgroundColor: '#f5f5f5' }}
                    />

                    {/* Status Dropdown */}
                    <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel id="status-label">Status *</InputLabel>
                        <Select
                            labelId="status-label"
                            value={updateFormData.status}
                            label="Status *"
                            onChange={(e) => handleInputChange('status', e.target.value)}
                        >
                            <MenuItem value="P">P</MenuItem>
                            <MenuItem value="C">C</MenuItem>
                        </Select>
                    </FormControl>

                    {/* Development Status */}
                    <TextField
                        fullWidth
                        label="Development Status"
                        value={updateFormData.developmentStatus}
                        onChange={(e) => handleInputChange('developmentStatus', e.target.value)}
                        sx={{ mb: 2 }}
                    />

                    {/* Remarks */}
                    <TextField
                        fullWidth
                        label="Remarks"
                        value={updateFormData.remarks}
                        onChange={(e) => handleInputChange('remarks', e.target.value)}
                        multiline
                        rows={3}
                        sx={{ mb: 3 }}
                    />

                    {/* Buttons */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button
                            variant="outlined"
                            onClick={handleModalClose}
                            disabled={updateLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={handleUpdateSubmit}
                            disabled={updateLoading}
                            sx={{
                                backgroundColor: '#075e54',
                                '&:hover': {
                                    backgroundColor: '#064d44'
                                }
                            }}
                        >
                            {updateLoading ? 'Updating...' : 'Update'}
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
}

export default MyPage;
