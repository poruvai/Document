import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    TextField,
    Button,
    Typography,
    Alert,
    InputAdornment,
    IconButton,
    Fade,
    CircularProgress
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Person,
    VpnKey,
    Login as LoginIcon
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate, useLocation } from 'react-router-dom';

const Login = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});

    const { login, loading, error, isAuthenticated, clearError } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            const from = location.state?.from?.pathname || '/dashboard';
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, navigate, location.state?.from?.pathname]);

    // Clear errors when form changes
    useEffect(() => {
        if (error) {
            clearError();
        }
    }, [formData, clearError, error]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear field-specific errors
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const result = await login(formData.username.trim(), formData.password);

        if (result.success) {
            // Navigation will happen automatically via useEffect
        }
        // Error is handled by the auth context
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSubmit(e);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                height: '100vh',
                width: '100%',
                background: '#f1f5f9',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: { xs: 2, sm: 3, md: 4 },
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                overflow: 'auto'
            }}
        >
            <Fade in={true} timeout={1000}>
                <Paper
                    elevation={24}
                    sx={{
                        position: 'relative',
                        zIndex: 1,
                        p: { xs: 3, sm: 4, md: 5 },
                        maxWidth: 440,
                        width: '100%',
                        margin: 'auto',
                        borderRadius: 4,
                        background: '#ffffff',
                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)',
                        border: '1px solid #e2e8f0',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                    }}
                >
                    {/* Header */}
                    <Box sx={{ textAlign: 'center', mb: 5 }}>
                        <Box
                            sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 100,
                                height: 100,
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                mb: 3,
                                boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
                                transition: 'transform 0.3s ease',
                                '&:hover': {
                                    transform: 'scale(1.05)'
                                }
                            }}
                        >
                            <img
                                src="/Logo.png"
                                alt="Logo"
                                style={{
                                    width: '70px',
                                    height: 'auto',
                                    filter: 'brightness(0) invert(1)'
                                }}
                            />
                        </Box>
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 700,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                mb: 1.5,
                                fontSize: { xs: '1.75rem', sm: '2rem', md: '2.125rem' },
                                letterSpacing: '-0.02em'
                            }}
                        >
                            Sign in to Document Intelligence System
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{
                                color: '#64748b',
                                fontSize: { xs: '0.875rem', sm: '0.95rem' },
                                fontWeight: 400,
                                lineHeight: 1.6
                            }}
                        >
                           
                        </Typography>
                    </Box>

                    {/* Error Alert */}
                    {error && (
                        <Alert
                            severity="error"
                            sx={{
                                mb: 3,
                                borderRadius: 2.5,
                                border: '1px solid #fee2e2',
                                backgroundColor: '#fef2f2',
                                color: '#991b1b',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                '& .MuiAlert-icon': {
                                    color: '#dc2626'
                                }
                            }}
                        >
                            {error}
                        </Alert>
                    )}

                    {/* Login Form */}
                    <Box component="form" onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            name="username"
                            label="Username"
                            value={formData.username}
                            onChange={handleInputChange}
                            onKeyPress={handleKeyPress}
                            error={!!errors.username}
                            helperText={errors.username}
                            disabled={loading}
                            autoComplete="username"
                            sx={{
                                mb: 3,
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2.5,
                                    backgroundColor: '#f8fafc',
                                    transition: 'all 0.3s ease',
                                    '& fieldset': {
                                        borderColor: '#e2e8f0',
                                        borderWidth: '1.5px'
                                    },
                                    '&:hover': {
                                        backgroundColor: '#f1f5f9',
                                        '& fieldset': {
                                            borderColor: '#667eea'
                                        }
                                    },
                                    '&.Mui-focused': {
                                        backgroundColor: '#ffffff',
                                        boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
                                        '& fieldset': {
                                            borderColor: '#667eea',
                                            borderWidth: '2px'
                                        }
                                    },
                                    '&.Mui-error fieldset': {
                                        borderColor: '#ef4444'
                                    }
                                }
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Person sx={{ color: '#667eea', fontSize: '1.25rem' }} />
                                    </InputAdornment>
                                )
                            }}
                            InputLabelProps={{
                                sx: {
                                    color: '#64748b',
                                    fontWeight: 500,
                                    fontSize: '0.95rem',
                                    '&.Mui-focused': {
                                        color: '#667eea',
                                        fontWeight: 600
                                    },
                                    '&.Mui-error': {
                                        color: '#ef4444'
                                    }
                                }
                            }}
                        />

                        <TextField
                            fullWidth
                            name="password"
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={handleInputChange}
                            onKeyPress={handleKeyPress}
                            error={!!errors.password}
                            helperText={errors.password}
                            disabled={loading}
                            autoComplete="current-password"
                            sx={{
                                mb: 4,
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2.5,
                                    backgroundColor: '#f8fafc',
                                    transition: 'all 0.3s ease',
                                    '& fieldset': {
                                        borderColor: '#e2e8f0',
                                        borderWidth: '1.5px'
                                    },
                                    '&:hover': {
                                        backgroundColor: '#f1f5f9',
                                        '& fieldset': {
                                            borderColor: '#667eea'
                                        }
                                    },
                                    '&.Mui-focused': {
                                        backgroundColor: '#ffffff',
                                        boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
                                        '& fieldset': {
                                            borderColor: '#667eea',
                                            borderWidth: '2px'
                                        }
                                    },
                                    '&.Mui-error fieldset': {
                                        borderColor: '#ef4444'
                                    }
                                }
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <VpnKey sx={{ color: '#667eea', fontSize: '1.25rem' }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                            disabled={loading}
                                            sx={{
                                                color: '#64748b',
                                                transition: 'all 0.2s ease',
                                                '&:hover': {
                                                    color: '#667eea',
                                                    backgroundColor: 'rgba(102, 126, 234, 0.08)'
                                                }
                                            }}
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                            InputLabelProps={{
                                sx: {
                                    color: '#64748b',
                                    fontWeight: 500,
                                    fontSize: '0.95rem',
                                    '&.Mui-focused': {
                                        color: '#667eea',
                                        fontWeight: 600
                                    },
                                    '&.Mui-error': {
                                        color: '#ef4444'
                                    }
                                }
                            }}
                        />

                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
                            sx={{
                                py: 2,
                                px: 4,
                                fontSize: '1rem',
                                fontWeight: 600,
                                borderRadius: 2.5,
                                textTransform: 'none',
                                letterSpacing: '0.02em',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                boxShadow: '0 10px 30px -5px rgba(102, 126, 234, 0.5)',
                                border: 'none',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #5568d3 0%, #6b3f8f 100%)',
                                    boxShadow: '0 15px 40px -7px rgba(102, 126, 234, 0.6)',
                                    transform: 'translateY(-2px)'
                                },
                                '&:active': {
                                    transform: 'translateY(0)',
                                    boxShadow: '0 5px 20px -5px rgba(102, 126, 234, 0.4)'
                                },
                                '&:disabled': {
                                    background: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)',
                                    boxShadow: 'none',
                                    color: '#64748b',
                                    cursor: 'not-allowed'
                                }
                            }}
                        >
                            {loading ? 'Signing In...' : 'Sign In'}
                        </Button>
                    </Box>

                    {/* Footer */}
                    <Box sx={{ textAlign: 'center', mt: 4, pt: 3, borderTop: '1px solid #e2e8f0' }}>
                        <Typography
                            variant="body2"
                            sx={{
                                color: '#94a3b8',
                                fontSize: '0.8rem',
                                fontWeight: 400,
                                letterSpacing: '0.02em'
                            }}
                        >
                            © 2025 Safe Software and Integrated Solutions Pvt Ltd
                        </Typography>
                        <Typography
                            variant="caption"
                            sx={{
                                color: '#cbd5e1',
                                fontSize: '0.7rem',
                                display: 'block',
                                mt: 0.5
                            }}
                        >
                            Secure • Reliable • Professional
                        </Typography>
                    </Box>
                </Paper>
            </Fade>
        </Box>
    );
};

export default Login;