import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReportUserOperatorChang.css';
import './Button3D.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function WorkReportReview() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [reportDate, setReportDate] = useState('');
    const [reportData, setReportData] = useState([]);
    const [showReportViewer, setShowReportViewer] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Fetch users on component mount
    useEffect(() => {
        fetchUsers();
        // Auto-fill today's date
        const today = new Date().toISOString().split('T')[0];
        setReportDate(today);
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch(`${API_BASE}/api/users-master`, {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            const result = await response.json();

            if (result.success && result.users) {
                setUsers(result.users);
                console.log('Users fetched from Tbl_UserMaster:', result.users.length);
            } else {
                console.error('Failed to fetch users:', result.message);
                setMessage({ type: 'error', text: result.message || 'Failed to fetch users list.' });
            }
        } catch (error) {
            console.error('Error fetching users:', error);
            setMessage({ type: 'error', text: 'Failed to fetch users list.' });
        }
    };

    const handleSearch = async () => {
        // Validate required fields
        if (!selectedUser || !reportDate) {
            setMessage({ type: 'error', text: 'Please select a user and report date.' });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const response = await fetch(`${API_BASE}/api/work-report-review`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    users: selectedUser,
                    reportDate: reportDate,
                }),
            });

            const result = await response.json();

            if (result.success) {
                setReportData(result.rows || []);
                setShowReportViewer(true);
                setMessage({ type: 'success', text: `Found ${result.rows?.length || 0} records.` });
            } else {
                setMessage({ type: 'error', text: result.message || 'Failed to fetch report data.' });
            }
        } catch (error) {
            console.error('Error searching report data:', error);
            setMessage({ type: 'error', text: 'Error fetching report data. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (showReportViewer) {
            setShowReportViewer(false);
            setReportData([]);
        } else {
            navigate('/dashboard');
        }
    };

    const renderReportViewer = () => {
        if (!showReportViewer) return null;

        return (
            <div style={{
                position: 'fixed',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 9999
            }}>
                <div style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    width: '95%',
                    height: '90%',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                }}>
                    {/* Report Header */}
                    <div style={{
                        background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
                        color: 'white',
                        padding: '20px 30px',
                        borderRadius: '12px 12px 0 0'
                    }}>
                        <h2 style={{ margin: '0', fontSize: '1.5rem', fontWeight: 'bold' }}>
                            Work Report Review - {selectedUser}
                        </h2>
                        <p style={{ margin: '5px 0 0 0', opacity: '0.9' }}>
                            Date: {reportDate} | Records: {reportData.length}
                        </p>
                    </div>

                    {/* Report Content */}
                    <div style={{
                        flex: 1,
                        padding: '20px',
                        overflow: 'auto',
                        backgroundColor: '#f8f9fa'
                    }}>
                        {reportData.length > 0 ? (
                            <div style={{
                                backgroundColor: '#ffffff',
                                borderRadius: '8px',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                overflow: 'hidden'
                            }}>
                                <table style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    fontSize: '14px'
                                }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#e3f2fd' }}>
                                            {Object.keys(reportData[0]).map((key, index) => (
                                                <th key={index} style={{
                                                    padding: '12px',
                                                    textAlign: 'left',
                                                    fontWeight: 'bold',
                                                    color: '#1565c0',
                                                    borderBottom: '2px solid #1976d2'
                                                }}>
                                                    {key}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reportData.map((row, index) => (
                                            <tr key={index} style={{
                                                backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                                                ':hover': { backgroundColor: '#e8f4f8' }
                                            }}>
                                                {Object.values(row).map((value, cellIndex) => (
                                                    <td key={cellIndex} style={{
                                                        padding: '10px 12px',
                                                        borderBottom: '1px solid #e0e0e0'
                                                    }}>
                                                        {value || '-'}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div style={{
                                textAlign: 'center',
                                padding: '40px',
                                color: '#666',
                                fontSize: '16px'
                            }}>
                                No data found for the selected criteria.
                            </div>
                        )}
                    </div>

                    {/* Close Button */}
                    <div style={{
                        padding: '20px',
                        textAlign: 'center',
                        borderTop: '1px solid #e0e0e0',
                        backgroundColor: '#ffffff'
                    }}>
                        <button
                            onClick={handleClose}
                            style={{
                                backgroundColor: '#f44336',
                                color: 'white',
                                border: 'none',
                                padding: '12px 30px',
                                borderRadius: '6px',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                transition: 'background-color 0.3s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#da190b'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '20px'
        }}>
            <div style={{
                maxWidth: '900px',
                margin: '0 auto',
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
                overflow: 'hidden'
            }}>
                {/* Header */}
                <div style={{
                    background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
                    color: 'white',
                    padding: '24px 30px',
                    textAlign: 'center'
                }}>
                    <h1 style={{
                        margin: '0',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
                    }}>
                        Work Report Review
                    </h1>
                    <p style={{
                        margin: '8px 0 0 0',
                        opacity: '0.9',
                        fontSize: '1.1rem'
                    }}>
                        Review work reports for selected users
                    </p>
                </div>

                {/* Form Content */}
                <div style={{ padding: '30px' }}>
                    {/* Message Display */}
                    {message.text && (
                        <div style={{
                            padding: '12px 16px',
                            borderRadius: '8px',
                            marginBottom: '20px',
                            backgroundColor: message.type === 'error' ? '#ffebee' : '#e8f5e8',
                            color: message.type === 'error' ? '#c62828' : '#2e7d32',
                            border: `1px solid ${message.type === 'error' ? '#ffcdd2' : '#c8e6c9'}`,
                            fontSize: '14px',
                            fontWeight: '500'
                        }}>
                            {message.text}
                        </div>
                    )}

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr auto',
                        gap: '20px',
                        alignItems: 'end'
                    }}>
                        {/* User Selection */}
                        <div>
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                fontWeight: 'bold',
                                color: '#333',
                                fontSize: '14px'
                            }}>
                                Select User <span style={{ color: '#f44336' }}>*</span>
                            </label>
                            <select
                                value={selectedUser}
                                onChange={(e) => setSelectedUser(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '2px solid #e0e0e0',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    backgroundColor: '#ffffff',
                                    transition: 'border-color 0.3s',
                                    outline: 'none'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                            >
                                <option value="">-- Select User --</option>
                                {users.map((user, index) => (
                                    <option key={index} value={user}>
                                        {user}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Date Selection */}
                        <div>
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                fontWeight: 'bold',
                                color: '#333',
                                fontSize: '14px'
                            }}>
                                Report Date <span style={{ color: '#f44336' }}>*</span>
                            </label>
                            <input
                                type="date"
                                value={reportDate}
                                onChange={(e) => setReportDate(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '12px',
                                    border: '2px solid #e0e0e0',
                                    borderRadius: '8px',
                                    fontSize: '16px',
                                    backgroundColor: '#ffffff',
                                    transition: 'border-color 0.3s',
                                    outline: 'none'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                            />
                        </div>

                        {/* Search Button */}
                        <button
                            onClick={handleSearch}
                            disabled={loading}
                            style={{
                                backgroundColor: loading ? '#cccccc' : '#1976d2',
                                color: 'white',
                                border: 'none',
                                padding: '12px 24px',
                                borderRadius: '8px',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                transition: 'background-color 0.3s',
                                minWidth: '120px'
                            }}
                            onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#1565c0')}
                            onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#1976d2')}
                        >
                            {loading ? 'Searching...' : 'Search'}
                        </button>
                    </div>

                    {/* Close Button */}
                    <div style={{ textAlign: 'center', marginTop: '30px' }}>
                        <button
                            onClick={handleClose}
                            style={{
                                backgroundColor: '#f44336',
                                color: 'white',
                                border: 'none',
                                padding: '12px 30px',
                                borderRadius: '6px',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                transition: 'background-color 0.3s',
                                minWidth: '120px'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#da190b'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>

            {/* Report Viewer Modal */}
            {renderReportViewer()}
        </div>
    );
}

export default WorkReportReview;