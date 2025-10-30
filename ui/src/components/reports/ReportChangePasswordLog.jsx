import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import './ReportUserOperatorChang.css';
import './Button3D.css';

function WorkReportReview() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reportData, setReportData] = useState([]);
  const [showReportViewer, setShowReportViewer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch users on component mount and auto-select logged-in user
  useEffect(() => {
    fetchUsers();
    // Auto-fill today's date for both fields
    const today = new Date().toISOString().split('T')[0];
    setFromDate(today);
    setToDate(today);

    // Auto-select logged-in username
    if (user?.username || user?.Name) {
      const loggedInUsername = user?.username || user?.Name;
      setSelectedUser(loggedInUsername);
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/user/dropdown');
      const result = response.data;

      if (result.success && result.data) {
        setUsers(result.data);
        console.log('Users fetched from sp_SelectUser:', result.data.length);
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
    if (!selectedUser || !fromDate || !toDate) {
      setMessage({ type: 'error', text: 'Please select a user, from date and to date.' });
      return;
    }

    // Validate date range
    if (new Date(fromDate) > new Date(toDate)) {
      setMessage({ type: 'error', text: 'From date cannot be greater than To date.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      console.log('Calling API with:', { user: selectedUser, fromDate, toDate });

      const response = await api.get(
        `/api/workreport?user=${encodeURIComponent(selectedUser)}&fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`
      );

      const result = response.data;
      console.log('API Response:', result);

      if (result.success) {
        setReportData(result.data || []);
        setShowReportViewer(true);
        setMessage({ type: 'success', text: `Found ${result.data?.length || 0} records.` });
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to fetch report data.' });
      }
    } catch (error) {
      console.error('Error searching report data:', error);
      setMessage({ type: 'error', text: `Error: ${error.message}` });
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

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Work Report - ${selectedUser}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 40px;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #1976d2;
            padding-bottom: 20px;
          }
          .header h1 {
            color: #1976d2;
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
            font-size: 14px;
          }
          .info-box {
            background: #f5f5f5;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 30px;
          }
          .info-box p {
            margin: 8px 0;
            font-size: 14px;
          }
          .info-box strong {
            color: #1976d2;
          }
          .report-content {
            line-height: 1.8;
            font-size: 14px;
          }
          .report-item {
            margin-bottom: 20px;
            padding: 15px;
            background: #fafafa;
            border-left: 4px solid #1976d2;
            border-radius: 4px;
          }
          .report-item .date {
            font-weight: bold;
            color: #1976d2;
            margin-bottom: 8px;
          }
          .report-item .content {
            color: #333;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e0e0e0;
            text-align: center;
            color: #666;
            font-size: 12px;
          }
          @media print {
            body { margin: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Work Report</h1>
          <p>Employee: ${selectedUser}</p>
          <p>Report Period: ${new Date(fromDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })} to ${new Date(toDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
          <p>Generated on: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
        </div>
        
        <div class="info-box">
          <p><strong>Total Records:</strong> ${reportData.length}</p>
          <p><strong>Report Type:</strong> Work Report Review</p>
        </div>

        <div class="report-content">
          ${reportData.map((row, idx) => {
      const content = Object.values(row).join(' ');
      return `
              <div class="report-item">
                <div class="date">Entry ${idx + 1}</div>
                <div class="content">${content}</div>
              </div>
            `;
    }).join('')}
        </div>

        <div class="footer">
          <p>This report was generated automatically for HR submission</p>
          <p>© ${new Date().getFullYear()} - Confidential Document</p>
        </div>

        <div class="no-print" style="text-align: center; margin-top: 30px;">
          <button onclick="window.print()" style="padding: 10px 30px; background: #1976d2; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">
            Print / Save as PDF
          </button>
          <button onclick="window.close()" style="padding: 10px 30px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; margin-left: 10px;">
            Close
          </button>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(reportHTML);
    printWindow.document.close();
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
              Period: {fromDate} to {toDate} | Records: {reportData.length}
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
                overflow: 'hidden',
                padding: '24px',
                fontSize: '16px',
                color: '#222'
              }}>
                {reportData.map((row, idx) => {
                  const dateObj = new Date(fromDate);
                  const formattedDate = dateObj.toLocaleDateString('en-GB', {
                    day: '2-digit', month: 'long', year: 'numeric'
                  });

                  // Display the actual data from the API response
                  return (
                    <div key={idx} style={{ marginBottom: '24px' }}>
                      <span style={{ fontWeight: 'bold', color: '#1565c0' }}>{formattedDate}</span>
                      {', '}
                      <span style={{ fontWeight: 'bold' }}>{selectedUser}</span>
                      {': '}
                      {/* Display the actual content from the database */}
                      {Object.entries(row).map(([, value], entryIdx) => (
                        <span key={entryIdx} style={{ color: '#333' }}>
                          {value || 'No data available'}
                          {entryIdx < Object.entries(row).length - 1 ? ' ' : ''}
                        </span>
                      ))}
                    </div>
                  );
                })}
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
            backgroundColor: '#ffffff',
            display: 'flex',
            gap: '15px',
            justifyContent: 'center'
          }}>
            <button
              onClick={handleExportPDF}
              style={{
                padding: '10px 30px',
                fontSize: '14px',
                backgroundColor: '#2e7d32',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#1b5e20'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#2e7d32'}
            >
              📄 Export to PDF
            </button>
            <button
              onClick={handleClose}
              style={{
                padding: '10px 30px',
                fontSize: '14px',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#1565c0'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#1976d2'}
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
      background: '#f5f5f5',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: '#1976d2',
          color: 'white',
          padding: '12px 20px',
          borderBottom: '3px solid #1565c0'
        }}>
          <h2 style={{
            margin: '0',
            fontSize: '16px',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            Work Report review
          </h2>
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
            gridTemplateColumns: '1fr 1fr 1fr',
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
                disabled={true}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  fontSize: '16px',
                  backgroundColor: '#f5f5f5',
                  transition: 'border-color 0.3s',
                  outline: 'none',
                  cursor: 'not-allowed',
                  opacity: 0.7
                }}
                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              >
                <option value="">-- Select User --</option>
                {users.map((user, index) => (
                  <option key={index} value={user.Name || user.User_Name || user}>
                    {user.Name || user.User_Name || user}
                  </option>
                ))}
              </select>
            </div>

            {/* From Date Selection */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: 'bold',
                color: '#333',
                fontSize: '14px'
              }}>
                From Date <span style={{ color: '#f44336' }}>*</span>
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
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

            {/* To Date Selection */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: 'bold',
                color: '#333',
                fontSize: '14px'
              }}>
                To Date <span style={{ color: '#f44336' }}>*</span>
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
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
          </div>

          {/* Search and Close Buttons */}
          <div style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'center',
            marginTop: '30px'
          }}>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="btn-3d"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button
              onClick={handleClose}
              className="btn-3d"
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