import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './ReportUserOperatorChang.css';
import './Button3D.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function WorkReport() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const [formData, setFormData] = useState({
    user: '',
    date: '',
    object: '',
    description: ''
  });
  const [objectSuggestions, setObjectSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Grid data state
  const [gridData, setGridData] = useState([]);
  const [gridLoading, setGridLoading] = useState(false);
  const [gridError, setGridError] = useState('');

  // Edit state for grid rows
  const [editedRows, setEditedRows] = useState({});

  // Image modal state
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentImage, setCurrentImage] = useState('');

  // Auto-fill user name and current date on component mount
  useEffect(() => {
    // Get current date in YYYY-MM-DD format
    const today = new Date().toISOString().split('T')[0];

    // Get logged-in user name from authentication context or default to 'poruvai'
    const loggedInUser = (authUser && authUser.username) ? authUser.username : 'poruvai';

    setFormData(prev => ({
      ...prev,
      user: loggedInUser,
      date: today
    }));
  }, [authUser]);

  // Fetch grid data when user is set
  useEffect(() => {
    const fetchGridData = async () => {
      if (!formData.user) return;

      setGridLoading(true);
      setGridError('');

      try {
        const response = await fetch(`${API_BASE}/api/requirements-tester?user=${encodeURIComponent(formData.user)}`);
        const result = await response.json();

        if (result.success && Array.isArray(result.rows)) {
          setGridData(result.rows);
        } else {
          setGridError(result.message || 'Failed to fetch requirements.');
        }
      } catch (error) {
        console.error('Error fetching grid data:', error);
        setGridError('Unable to load requirements. Please try again.');
      } finally {
        setGridLoading(false);
      }
    };

    fetchGridData();
  }, [formData.user]);

  // Fetch data table suggestions when object field changes
  useEffect(() => {
    const fetchObjectSuggestions = async () => {
      if (formData.object.length >= 2) {
        try {
          const response = await fetch(`${API_BASE}/api/data-table`);
          const result = await response.json();

          if (result.success && result.data) {
            // Filter suggestions based on input
            const filtered = result.data.filter(item =>
              item.TableName && item.TableName.toLowerCase().includes(formData.object.toLowerCase())
            );
            setObjectSuggestions(filtered);
            setShowSuggestions(filtered.length > 0);
          }
        } catch (error) {
          console.error('Error fetching object suggestions:', error);
        }
      } else {
        setShowSuggestions(false);
        setObjectSuggestions([]);
      }
    };

    const debounceTimer = setTimeout(fetchObjectSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [formData.object]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleObjectSelect = (tableName) => {
    setFormData(prev => ({
      ...prev,
      object: tableName
    }));
    setShowSuggestions(false);
    setObjectSuggestions([]); // Clear suggestions after selection
  };

  const handleSave = async () => {
    // Validate required fields
    if (!formData.user || !formData.date || !formData.object || !formData.description) {
      setMessage({ type: 'error', text: 'All fields are required.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${API_BASE}/api/work-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Work report saved successfully!' });
        // Reset form except user and date
        setFormData(prev => ({
          ...prev,
          object: '',
          description: ''
        }));
        // Refresh grid data after saving
        const gridResponse = await fetch(`${API_BASE}/api/requirements-tester?user=${encodeURIComponent(formData.user)}`);
        const gridResult = await gridResponse.json();
        if (gridResult.success && Array.isArray(gridResult.rows)) {
          setGridData(gridResult.rows);
        }
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to save work report.' });
      }
    } catch (error) {
      console.error('Error saving work report:', error);
      setMessage({ type: 'error', text: 'Error saving work report. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    navigate('/dashboard');
  };

  // Handle grid field edit
  const handleGridFieldChange = (refNo, field, value) => {
    setEditedRows(prev => ({
      ...prev,
      [refNo]: {
        ...prev[refNo],
        [field]: value
      }
    }));
  };

  // Handle Update button click for a row
  const handleUpdateRow = async (row) => {
    const refNo = row.RefNo;
    const editedData = editedRows[refNo] || {};

    const updateData = {
      refNo: refNo,
      developmentStatus: editedData.DevelopmentStarus !== undefined ? editedData.DevelopmentStarus : row.DevelopmentStarus,
      status: editedData.Status !== undefined ? editedData.Status : row.Status,
      remarks: editedData.Remarks !== undefined ? editedData.Remarks : row.Remarks
    };

    try {
      const response = await fetch(`${API_BASE}/api/requirements-update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Record updated successfully!' });
        // Refresh grid data
        const gridResponse = await fetch(`${API_BASE}/api/requirements-tester?user=${encodeURIComponent(formData.user)}`);
        const gridResult = await gridResponse.json();
        if (gridResult.success && Array.isArray(gridResult.rows)) {
          setGridData(gridResult.rows);
        }
        // Clear edited state for this row
        setEditedRows(prev => {
          const newState = { ...prev };
          delete newState[refNo];
          return newState;
        });
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update record.' });
      }
    } catch (error) {
      console.error('Error updating record:', error);
      setMessage({ type: 'error', text: 'Error updating record. Please try again.' });
    }
  };

  // Handle image view
  const handleViewImage = (imagePath) => {
    // Check if imagePath is just a filename or already contains full path
    let imageUrl;
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      // Already a full URL
      imageUrl = imagePath;
    } else if (imagePath.includes('C:/') || imagePath.includes('C:\\')) {
      // Old format with full path - extract filename
      const filename = imagePath.split(/[/\\]/).pop();
      imageUrl = `${API_BASE}/images/${filename}`;
    } else {
      // Just filename
      imageUrl = `${API_BASE}/images/${imagePath}`;
    }
    setCurrentImage(imageUrl);
    setShowImageModal(true);
  };

  // Close image modal
  const handleCloseImageModal = () => {
    setShowImageModal(false);
    setCurrentImage('');
  };

  return (
    <div>
      <div style={{
        maxWidth: '800px',
        margin: '20px auto',
        padding: '30px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        fontFamily: 'Arial, sans-serif'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '30px',
          paddingBottom: '20px',
          borderBottom: '2px solid #e0e0e0'
        }}>
          <h2 style={{
            fontSize: '2rem',
            color: '#0d47a1',
            fontWeight: 'bold',
            margin: '0'
          }}>
            Work Report
          </h2>
        </div>

        {/* Message Display */}
        {message.text && (
          <div style={{
            padding: '12px',
            marginBottom: '20px',
            borderRadius: '6px',
            backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
            border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
            color: message.type === 'success' ? '#155724' : '#721c24'
          }}>
            {message.text}
          </div>
        )}

        {/* Form Fields */}
        <div style={{ display: 'grid', gap: '20px' }}>
          {/* User Field */}
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              User:
            </label>
            <input
              type="text"
              name="user"
              value={formData.user}
              disabled
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '16px',
                backgroundColor: '#f5f5f5',
                color: '#666',
                cursor: 'not-allowed'
              }}
            />
          </div>

          {/* Date Field */}
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Date:
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0d47a1'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          {/* Object Field with Suggestions */}
          <div style={{ position: 'relative' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Object:
            </label>
            <input
              type="text"
              name="object"
              value={formData.object}
              onChange={handleInputChange}
              placeholder="Type to search objects..."
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0d47a1'}
              onBlur={(e) => {
                e.target.style.borderColor = '#e0e0e0';
                // Delay hiding suggestions to allow click
                setTimeout(() => {
                  setShowSuggestions(false);
                  setObjectSuggestions([]);
                }, 300);
              }}
            />

            {/* Suggestions Dropdown */}
            {showSuggestions && objectSuggestions.length > 0 && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: '0',
                right: '0',
                backgroundColor: '#ffffff',
                border: '1px solid #ccc',
                borderRadius: '6px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 1000
              }}>
                {objectSuggestions.map((item, index) => (
                  <div
                    key={index}
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevent input blur
                      handleObjectSelect(item.TableName);
                    }}
                    onClick={() => handleObjectSelect(item.TableName)}
                    style={{
                      padding: '12px',
                      cursor: 'pointer',
                      borderBottom: index < objectSuggestions.length - 1 ? '1px solid #eee' : 'none',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                  >
                    <span style={{ fontWeight: 'bold', color: item.Color || '#333' }}>
                      {item.TableName}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Description Field */}
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Description:
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter detailed description..."
              rows="6"
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.3s',
                resize: 'vertical',
                fontFamily: 'Arial, sans-serif'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0d47a1'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          marginTop: '30px',
          paddingTop: '20px',
          borderTop: '1px solid #e0e0e0'
        }} className="btn-3d-container">
          <button
            onClick={handleSave}
            disabled={loading}
            className="btn-3d"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>

          <button
            onClick={handleClose}
            className="btn-3d"
          >
            Close
          </button>
        </div>
      </div>

      {/* Separate Grid Report Card - Full Width */}
      <div style={{
        width: '100%',
        margin: '40px auto 20px',
        padding: '30px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        fontFamily: 'Arial, sans-serif'
      }}>
        <h3 style={{
          fontSize: '1.8rem',
          color: '#0d47a1',
          fontWeight: 'bold',
          marginBottom: '30px',
          textAlign: 'center',
          borderBottom: '2px solid #e0e0e0',
          paddingBottom: '15px'
        }}>
          Requirements Report
        </h3>

        {gridError && (
          <div style={{
            padding: '12px',
            marginBottom: '20px',
            borderRadius: '6px',
            backgroundColor: '#f8d7da',
            border: '1px solid #f5c6cb',
            color: '#721c24'
          }}>
            {gridError}
          </div>
        )}

        {gridLoading ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
            Loading requirements...
          </div>
        ) : gridData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
            No requirements found.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: '#fff',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              borderRadius: '6px',
              minWidth: '1800px'
            }}>
              <thead>
                <tr style={{
                  backgroundColor: '#1976d2',
                  color: '#fff'
                }}>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '60px' }}>Slno</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>Cmp_Code</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>RefNo</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>RgDate</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '120px' }}>Screen</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '200px' }}>Url</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '250px' }}>Description</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>Tester</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>Assignee</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>AssignedTo</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '150px' }}>Dev Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '120px' }}>Status</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '200px' }}>Remarks</th>
                  <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>Screenshot</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #0d47a1', minWidth: '100px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {gridData.map((row, index) => {
                  const editedData = editedRows[row.RefNo] || {};
                  return (
                    <tr key={row.Slno || index} style={{
                      backgroundColor: index % 2 === 0 ? '#f9f9f9' : '#fff',
                      transition: 'background-color 0.2s'
                    }}>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.Slno}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.Cmp_Code}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.RefNo}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.RgDate}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.Screen}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row.Url}
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {row.Descritpion}
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.Tester}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.Assignee}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>{row.AssignedTo}</td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>
                        <input
                          type="text"
                          value={editedData.DevelopmentStarus !== undefined ? editedData.DevelopmentStarus : row.DevelopmentStarus || ''}
                          onChange={(e) => handleGridFieldChange(row.RefNo, 'DevelopmentStarus', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            fontSize: '14px'
                          }}
                        />
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>
                        <input
                          type="text"
                          value={editedData.Status !== undefined ? editedData.Status : row.Status || ''}
                          onChange={(e) => handleGridFieldChange(row.RefNo, 'Status', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            fontSize: '14px'
                          }}
                        />
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0' }}>
                        <textarea
                          value={editedData.Remarks !== undefined ? editedData.Remarks : row.Remarks || ''}
                          onChange={(e) => handleGridFieldChange(row.RefNo, 'Remarks', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '6px',
                            border: '1px solid #ccc',
                            borderRadius: '4px',
                            fontSize: '14px',
                            resize: 'vertical',
                            minHeight: '40px'
                          }}
                        />
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                        {row.Screenshot ? (
                          <button
                            onClick={() => handleViewImage(row.Screenshot)}
                            style={{
                              backgroundColor: '#2196F3',
                              color: '#fff',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '14px'
                            }}
                          >
                            View
                          </button>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
                        <button
                          onClick={() => handleUpdateRow(row)}
                          style={{
                            backgroundColor: '#4caf50',
                            color: '#fff',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 'bold'
                          }}
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {showImageModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999
          }}
          onClick={handleCloseImageModal}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '90%',
              maxHeight: '90%',
              backgroundColor: '#fff',
              padding: '20px',
              borderRadius: '8px'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleCloseImageModal}
              style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                backgroundColor: '#f44336',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                cursor: 'pointer',
                fontSize: '18px',
                fontWeight: 'bold'
              }}
            >
              ×
            </button>
            <img
              src={currentImage}
              alt="Screenshot"
              style={{
                maxWidth: '100%',
                maxHeight: '80vh',
                objectFit: 'contain'
              }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3EImage not found%3C/text%3E%3C/svg%3E';
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkReport;