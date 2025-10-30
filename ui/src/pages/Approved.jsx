import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

function Approved() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [requirements, setRequirements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [selectedRequirement, setSelectedRequirement] = useState(null);
    const [approvalStatus, setApprovalStatus] = useState('Approved');
    const [finalStatusText, setFinalStatusText] = useState('');

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(100); // Show 100 records per page
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch requirements
    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');

            const username = user?.username || user?.Name;
            if (!username) {
                setError('No user found. Please login.');
                return;
            }

            // Fetch requirements
            const reqRes = await api.get(`/api/approved/requirements?user=${encodeURIComponent(username)}`);

            const reqData = reqRes.data;

            console.log('Requirements:', reqData);

            setRequirements(reqData.data || []);

        } catch (err) {
            console.error('Error fetching data:', err);
            setError(err.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    // Fetch data on mount
    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Filter and paginate requirements
    const filteredRequirements = useMemo(() => {
        if (!searchTerm.trim()) return requirements;

        const search = searchTerm.toLowerCase();
        return requirements.filter(req =>
            (req.RefNo?.toString().toLowerCase().includes(search)) ||
            (req.CustomerName?.toLowerCase().includes(search)) ||
            (req.Cmp_Code?.toLowerCase().includes(search)) ||
            (req.Components?.toLowerCase().includes(search)) ||
            (req.Url?.toLowerCase().includes(search)) ||
            (req.Descritpion?.toLowerCase().includes(search)) ||
            (req.Description?.toLowerCase().includes(search)) ||
            (req.Assignee?.toLowerCase().includes(search)) ||
            (req.AssignedTo?.toLowerCase().includes(search))
        );
    }, [requirements, searchTerm]);

    const paginatedRequirements = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredRequirements.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredRequirements, currentPage, itemsPerPage]);

    const totalPages = useMemo(() =>
        Math.ceil(filteredRequirements.length / itemsPerPage),
        [filteredRequirements.length, itemsPerPage]
    );

    // Reset to page 1 when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Handle update button click - Open modal
    const handleUpdate = (requirement) => {
        setSelectedRequirement(requirement);
        setApprovalStatus('Approved');
        setFinalStatusText('');
        setShowModal(true);
    };

    // Handle modal save
    const handleModalSave = async () => {
        if (!selectedRequirement) return;

        const refNo = selectedRequirement.RefNo;

        try {
            setError('');
            setSuccess('');

            const response = await api.post('/api/requpdate/approval', {
                refNo: refNo,
                approved: approvalStatus,
                finalStatus: finalStatusText
            });

            const result = response.data;

            if (!response.ok) {
                throw new Error(result.message || 'Failed to update requirement');
            }

            // Close modal and refresh data
            setShowModal(false);
            setSelectedRequirement(null);
            fetchData();

        } catch (err) {
            console.error('Update error:', err);
            setError(err.message || 'Failed to update requirement');
        }
    };

    // Handle modal cancel
    const handleModalCancel = () => {
        setShowModal(false);
        setSelectedRequirement(null);
        setApprovalStatus('Approved');
        setFinalStatusText('');
    };

    // Handle close button
    const handleClose = () => {
        navigate('/dashboard');
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                fontSize: '16px',
                color: '#666'
            }}>
                Loading...
            </div>
        );
    }

    return (
        <div style={{
            padding: '20px',
            maxWidth: '1400px',
            margin: '0 auto',
            backgroundColor: '#ffffff',
            minHeight: '100vh'
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: '2px solid #075e54'
            }}>
                <div>
                    <h2 style={{
                        fontSize: '16px',
                        fontWeight: '400',
                        color: '#075e54',
                        margin: '0 0 4px 0',
                        letterSpacing: '0.3px'
                    }}>
                        Approved Requirements
                    </h2>
                    <p style={{
                        fontSize: '13px',
                        fontWeight: '300',
                        color: '#666',
                        margin: '0',
                        fontStyle: 'italic'
                    }}>
                        User: {user?.username || user?.Name}
                    </p>
                </div>

                <button
                    onClick={handleClose}
                    style={{
                        padding: '8px 24px',
                        fontSize: '13px',
                        backgroundColor: '#1976d2', // Blue
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontWeight: '500',
                        transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#1565c0'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#1976d2'}
                >
                    Close
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div style={{
                    backgroundColor: '#ffebee',
                    color: '#c62828',
                    padding: '12px 16px',
                    borderRadius: '4px',
                    marginBottom: '16px',
                    border: '1px solid #ef9a9a',
                    fontSize: '14px'
                }}>
                    {error}
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div style={{
                    backgroundColor: '#e8f5e9',
                    color: '#2e7d32',
                    padding: '12px 16px',
                    borderRadius: '4px',
                    marginBottom: '16px',
                    border: '1px solid #81c784',
                    fontSize: '14px'
                }}>
                    {success}
                </div>
            )}

            {/* Search and Stats Bar */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
                gap: '16px'
            }}>
                <input
                    type="text"
                    placeholder="Search by RefNo, Customer, Components, Assignee..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        flex: 1,
                        padding: '10px 15px',
                        fontSize: '14px',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        outline: 'none'
                    }}
                />
                <div style={{
                    fontSize: '13px',
                    color: '#666',
                    whiteSpace: 'nowrap'
                }}>
                    Showing {paginatedRequirements.length > 0 ? ((currentPage - 1) * itemsPerPage) + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredRequirements.length)} of {filteredRequirements.length}
                    {searchTerm && ` (filtered from ${requirements.length} total)`}
                </div>
            </div>

            {/* Grid/Table */}
            <div style={{
                overflowX: 'auto',
                border: '1px solid #e0e0e0',
                borderRadius: '4px'
            }}>
                <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '13px'
                }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f5f5f5' }}>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                RefNo
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                CustomerName
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                Components
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                Description
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                Assignee
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                AssignedTo
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                DevelopmentStatus
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                Status
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'left',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                Remarks
                            </th>
                            <th style={{
                                padding: '12px 8px',
                                textAlign: 'center',
                                borderBottom: '2px solid #e0e0e0',
                                fontWeight: '600',
                                color: '#555',
                                fontSize: '13px',
                                whiteSpace: 'nowrap'
                            }}>
                                Action
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedRequirements.length > 0 ? (
                            paginatedRequirements.map((req, rowIndex) => (
                                <tr key={rowIndex} style={{
                                    backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#fafafa',
                                    transition: 'background-color 0.2s'
                                }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = rowIndex % 2 === 0 ? '#ffffff' : '#fafafa'}
                                >
                                    {/* RefNo */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.RefNo || ''}
                                    </td>
                                    {/* CustomerName (Cmp_Code) */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.CustomerName || req.Cmp_Code || ''}
                                    </td>
                                    {/* Components (Url) */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.Components || req.Url || ''}
                                    </td>
                                    {/* Description */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.Descritpion || req.Description || ''}
                                    </td>
                                    {/* Assignee */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.Assignee || ''}
                                    </td>
                                    {/* AssignedTo */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.AssignedTo || ''}
                                    </td>
                                    {/* DevelopmentStatus */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.DevelopmentStarus || req.DevelopmentStatus || ''}
                                    </td>
                                    {/* Status */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.Status || ''}
                                    </td>
                                    {/* Remarks */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        color: '#333',
                                        fontSize: '13px'
                                    }}>
                                        {req.Remarks || ''}
                                    </td>
                                    {/* Update Button */}
                                    <td style={{
                                        padding: '10px 8px',
                                        borderBottom: '1px solid #e0e0e0',
                                        textAlign: 'center'
                                    }}>
                                        <button
                                            onClick={() => handleUpdate(req)}
                                            style={{
                                                padding: '6px 16px',
                                                fontSize: '13px',
                                                backgroundColor: '#1976d2', // Blue
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '3px',
                                                cursor: 'pointer',
                                                fontWeight: '500',
                                                transition: 'background-color 0.2s'
                                            }}
                                            onMouseOver={(e) => e.target.style.backgroundColor = '#1565c0'}
                                            onMouseOut={(e) => e.target.style.backgroundColor = '#1976d2'}
                                        >
                                            Update
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="100%" style={{
                                    padding: '40px',
                                    textAlign: 'center',
                                    color: '#999',
                                    fontSize: '14px'
                                }}>
                                    No requirements found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '20px',
                    padding: '12px',
                    backgroundColor: '#f5f5f5',
                    borderRadius: '4px'
                }}>
                    <button
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        style={{
                            padding: '6px 12px',
                            fontSize: '13px',
                            backgroundColor: currentPage === 1 ? '#ccc' : '#1976d2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        First
                    </button>
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        style={{
                            padding: '6px 12px',
                            fontSize: '13px',
                            backgroundColor: currentPage === 1 ? '#ccc' : '#1976d2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        ← Previous
                    </button>
                    <span style={{
                        fontSize: '13px',
                        fontWeight: '600',
                        color: '#333'
                    }}>
                        Page {currentPage} of {totalPages}
                    </span>
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        style={{
                            padding: '6px 12px',
                            fontSize: '13px',
                            backgroundColor: currentPage === totalPages ? '#ccc' : '#1976d2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        Next →
                    </button>
                    <button
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        style={{
                            padding: '6px 12px',
                            fontSize: '13px',
                            backgroundColor: currentPage === totalPages ? '#ccc' : '#1976d2',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                            fontWeight: '500'
                        }}
                    >
                        Last
                    </button>
                </div>
            )}

            {/* Modal for Approval */}
            {showModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '24px',
                        borderRadius: '8px',
                        minWidth: '500px',
                        maxWidth: '600px',
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
                    }}>
                        <h3 style={{
                            margin: '0 0 20px 0',
                            fontSize: '18px',
                            fontWeight: '600',
                            color: '#333',
                            borderBottom: '2px solid #075e54',
                            paddingBottom: '10px'
                        }}>
                            Update Requirement - {selectedRequirement?.RefNo}
                        </h3>

                        {/* Radio Buttons */}
                        <div style={{
                            marginBottom: '20px'
                        }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '10px',
                                fontSize: '14px',
                                fontWeight: '600',
                                color: '#555'
                            }}>
                                Status:
                            </label>
                            <div style={{
                                display: 'flex',
                                gap: '20px'
                            }}>
                                <label style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}>
                                    <input
                                        type="radio"
                                        value="Approved"
                                        checked={approvalStatus === 'Approved'}
                                        onChange={(e) => setApprovalStatus(e.target.value)}
                                        style={{
                                            marginRight: '8px',
                                            cursor: 'pointer'
                                        }}
                                    />
                                    Approved
                                </label>
                                <label style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    fontSize: '14px'
                                }}>
                                    <input
                                        type="radio"
                                        value="Rejected"
                                        checked={approvalStatus === 'Rejected'}
                                        onChange={(e) => setApprovalStatus(e.target.value)}
                                        style={{
                                            marginRight: '8px',
                                            cursor: 'pointer'
                                        }}
                                    />
                                    Rejected
                                </label>
                            </div>
                        </div>

                        {/* Text Box for Comments */}
                        <div style={{
                            marginBottom: '20px'
                        }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '8px',
                                fontSize: '14px',
                                fontWeight: '600',
                                color: '#555'
                            }}>
                                Comments:
                            </label>
                            <textarea
                                value={finalStatusText}
                                onChange={(e) => setFinalStatusText(e.target.value)}
                                placeholder="Enter your comments here..."
                                style={{
                                    width: '100%',
                                    minHeight: '100px',
                                    padding: '10px',
                                    fontSize: '14px',
                                    border: '1px solid #ccc',
                                    borderRadius: '4px',
                                    outline: 'none',
                                    resize: 'vertical',
                                    fontFamily: 'inherit'
                                }}
                            />
                        </div>

                        {/* Modal Buttons */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '12px',
                            marginTop: '24px'
                        }}>
                            <button
                                onClick={handleModalCancel}
                                style={{
                                    padding: '8px 20px',
                                    fontSize: '14px',
                                    backgroundColor: '#757575',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: '500',
                                    transition: 'background-color 0.2s'
                                }}
                                onMouseOver={(e) => e.target.style.backgroundColor = '#616161'}
                                onMouseOut={(e) => e.target.style.backgroundColor = '#757575'}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleModalSave}
                                style={{
                                    padding: '8px 20px',
                                    fontSize: '14px',
                                    backgroundColor: '#075e54',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: '500',
                                    transition: 'background-color 0.2s'
                                }}
                                onMouseOver={(e) => e.target.style.backgroundColor = '#064940'}
                                onMouseOut={(e) => e.target.style.backgroundColor = '#075e54'}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Approved;
