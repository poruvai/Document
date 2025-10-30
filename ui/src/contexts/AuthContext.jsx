import React, { createContext, useReducer, useEffect } from 'react';

// Create the authentication context
const AuthContext = createContext();

// Initial state
const initialState = {
    isAuthenticated: false,
    user: null,
    token: null,
    loading: true,
    error: null
};

// Action types
const AUTH_ACTIONS = {
    LOGIN_START: 'LOGIN_START',
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGIN_FAILURE: 'LOGIN_FAILURE',
    LOGOUT: 'LOGOUT',
    REFRESH_TOKEN: 'REFRESH_TOKEN',
    CLEAR_ERROR: 'CLEAR_ERROR',
    SET_LOADING: 'SET_LOADING'
};

// Auth reducer
const authReducer = (state, action) => {
    switch (action.type) {
        case AUTH_ACTIONS.LOGIN_START:
            return {
                ...state,
                loading: true,
                error: null
            };

        case AUTH_ACTIONS.LOGIN_SUCCESS:
            return {
                ...state,
                isAuthenticated: true,
                user: action.payload.user,
                token: action.payload.token,
                loading: false,
                error: null
            };

        case AUTH_ACTIONS.LOGIN_FAILURE:
            return {
                ...state,
                isAuthenticated: false,
                user: null,
                token: null,
                loading: false,
                error: action.payload
            };

        case AUTH_ACTIONS.LOGOUT:
            return {
                ...initialState,
                loading: false
            };

        case AUTH_ACTIONS.REFRESH_TOKEN:
            return {
                ...state,
                token: action.payload.token,
                user: action.payload.user
            };

        case AUTH_ACTIONS.CLEAR_ERROR:
            return {
                ...state,
                error: null
            };

        case AUTH_ACTIONS.SET_LOADING:
            return {
                ...state,
                loading: action.payload
            };

        default:
            return state;
    }
};

// Auth provider component
export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Store token in localStorage
    const setTokenInStorage = (token) => {
        if (token) {
            localStorage.setItem('accessToken', token);
        } else {
            localStorage.removeItem('accessToken');
        }
    };

    // Get token from localStorage
    const getTokenFromStorage = () => {
        return localStorage.getItem('accessToken');
    };

    // Login function
    const login = async (username, password) => {
        dispatch({ type: AUTH_ACTIONS.LOGIN_START });

        try {
            // Call the login endpoint with JWT support
            // Use relative URL for Vite proxy
            const response = await fetch('/api/user/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Extract user data and JWT tokens
                const userData = data.data;
                const accessToken = data.accessToken;
                const refreshToken = data.refreshToken;

                // Store tokens
                setTokenInStorage(accessToken);
                localStorage.setItem('refreshToken', refreshToken);

                dispatch({
                    type: AUTH_ACTIONS.LOGIN_SUCCESS,
                    payload: {
                        user: {
                            userId: userData.UserId,
                            username: userData.Name,
                            role: 'user'
                        },
                        token: accessToken
                    }
                });

                return { success: true };
            } else {
                const errorMessage = data.message || 'Login failed';
                dispatch({
                    type: AUTH_ACTIONS.LOGIN_FAILURE,
                    payload: errorMessage
                });
                return { success: false, message: errorMessage };
            }
        } catch (error) {
            console.error('Login error:', error);
            const errorMessage = 'Network error. Please check your connection.';
            dispatch({
                type: AUTH_ACTIONS.LOGIN_FAILURE,
                payload: errorMessage
            });
            return { success: false, message: errorMessage };
        }
    };    // Logout function
    const logout = async () => {
        try {
            // Call logout endpoint to clear server-side cookies (if endpoint exists)
            // Note: This endpoint doesn't exist in your backend, so it will fail gracefully
            await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } catch (error) {
            console.warn('Logout request failed (this is normal if endpoint does not exist):', error);
        } finally {
            // Clear local storage and state regardless of server response
            setTokenInStorage(null);
            localStorage.removeItem('refreshToken');
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
        }
    };

    // Refresh token function
    const refreshToken = async () => {
        try {
            const storedRefreshToken = localStorage.getItem('refreshToken');

            if (!storedRefreshToken) {
                throw new Error('No refresh token available');
            }

            // Use relative URL for Vite proxy
            const response = await fetch('/api/user/refresh-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ refreshToken: storedRefreshToken })
            });

            const data = await response.json();

            if (data.success) {
                const newAccessToken = data.accessToken;
                setTokenInStorage(newAccessToken);

                dispatch({
                    type: AUTH_ACTIONS.REFRESH_TOKEN,
                    payload: {
                        user: state.user, // Keep existing user data
                        token: newAccessToken
                    }
                });

                return { success: true, accessToken: newAccessToken };
            } else {
                throw new Error('Token refresh failed');
            }
        } catch (error) {
            console.error('Token refresh error:', error);
            // If refresh fails, logout user
            logout();
            return { success: false };
        }
    };

    // Check if token exists and restore session on mount
    useEffect(() => {
        const token = getTokenFromStorage();
        const storedRefreshToken = localStorage.getItem('refreshToken');

        if (token && storedRefreshToken) {
            // Token exists, decode and restore user session
            try {
                // Decode the JWT token (without verification - just to get payload)
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));

                const decoded = JSON.parse(jsonPayload);

                // Check if token is expired
                const currentTime = Date.now() / 1000;
                if (decoded.exp && decoded.exp > currentTime) {
                    // Token is still valid, restore session
                    dispatch({
                        type: AUTH_ACTIONS.LOGIN_SUCCESS,
                        payload: {
                            user: {
                                userId: decoded.userId,
                                username: decoded.username,
                                role: decoded.role || 'user'
                            },
                            token: token
                        }
                    });
                } else {
                    // Token expired, clear it
                    setTokenInStorage(null);
                    localStorage.removeItem('refreshToken');
                }
            } catch (error) {
                console.error('Error decoding token:', error);
                // If there's an error, clear the tokens
                setTokenInStorage(null);
                localStorage.removeItem('refreshToken');
            }
        }

        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
    }, []);

    // Clear error
    const clearError = () => {
        dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
    };

    // Auto-refresh token before expiration (every 20 minutes)
    useEffect(() => {
        if (state.isAuthenticated) {
            const interval = setInterval(() => {
                refreshToken();
            }, 20 * 60 * 1000); // 20 minutes

            return () => clearInterval(interval);
        }
    }, [state.isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

    // Context value
    const value = {
        ...state,
        login,
        logout,
        refreshToken,
        clearError
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;