import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './ReportUserOperatorChang.css';
import './Button3D.css';

function ReportAccChangSpeciSignature() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [companyName, setCompanyName] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [reportType, setReportType] = useState('pending'); // 'pending' or 'completed'
  const [gridData, setGridData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch companies on mount
  useEffect(() => {
    // Auto-fill today's date
    const today = new Date().toISOString().split('T')[0];
    setFromDate(today);
    setToDate(today);
    // Fetch companies on load
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      console.log('Fetching companies from API with parameter 1...');
      const response = await api.get('/api/comp/companies');
      const result = response.data;
      console.log('API Response:', result);

      if (result.success && result.data) {
        setCompanies(result.data);
        console.log('Companies fetched:', result.data.length);
        if (result.data.length > 0) {
          console.log('First company:', result.data[0]);
          console.log('All fields in first company:', Object.keys(result.data[0]));
        }
      } else {
        console.error('Failed to fetch companies:', result.message);
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const handleCompanyChange = (e) => {
    const value = e.target.value;
    setCompanyName(value);

    console.log('Company name changed:', value);

    if (value.length > 0) {
      // Filter companies client-side based on Br_Name field
      const filtered = companies.filter(comp => {
        const companyText = comp.Br_Name || '';
        return companyText.toString().toLowerCase().includes(value.toLowerCase());
      });
      console.log('Filtered companies:', filtered.length);
      setFilteredCompanies(filtered);
      setShowDropdown(filtered.length > 0);
    } else {
      setFilteredCompanies([]);
      setShowDropdown(false);
    }
  };

  const handleSelectCompany = (comp) => {
    const name = comp.Br_Name || '';
    console.log('Selected company:', name);
    setCompanyName(name);
    setShowDropdown(false);
  };

  const handleSearch = async () => {
    if (!companyName || !fromDate || !toDate) {
      setMessage({ type: 'error', text: 'Please enter company name and date range.' });
      return;
    }

    if (new Date(fromDate) > new Date(toDate)) {
      setMessage({ type: 'error', text: 'From date cannot be greater than To date.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const endpoint = reportType === 'pending'
        ? `/api/comp/pending?company=${encodeURIComponent(companyName)}&fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`
        : `/api/comp/completed?company=${encodeURIComponent(companyName)}&fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`;

      const response = await api.get(endpoint);
      const result = response.data;

      if (result.success) {
        setGridData(result.data || []);
        setMessage({ type: '', text: '' }); // Clear any messages on success
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to fetch report.' });
        setGridData([]);
      }
    } catch (error) {
      console.error('Error searching reports:', error);
      setMessage({ type: 'error', text: 'Error fetching reports. Please try again.' });
      setGridData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    navigate('/dashboard');
  };

  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#f5f5f5'
    }}>
      {/* Header and Search Section - 20% */}
      <div style={{
        height: '20%',
        backgroundColor: '#ffffff',
        borderBottom: '2px solid #e0e0e0',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Title Header */}
        <div style={{
          backgroundColor: '#1976d2',
          color: 'white',
          padding: '12px 20px',
          borderBottom: '3px solid #1565c0'
        }}>
          <h2 style={{
            margin: '0',
            fontSize: '18px',
            fontWeight: '600',
            textAlign: 'center'
          }}>
            Company wise Work Status
          </h2>
        </div>

        {/* Search Form */}
        <div style={{
          padding: '15px 20px',
          flex: 1,
          display: 'flex',
          alignItems: 'center'
        }}>
          {/* Message Display */}
          {message.text && (
            <div style={{
              position: 'absolute',
              top: '60px',
              left: '20px',
              right: '20px',
              padding: '10px 12px',
              borderRadius: '4px',
              backgroundColor: message.type === 'error' ? '#ffebee' : '#e8f5e8',
              color: message.type === 'error' ? '#c62828' : '#2e7d32',
              border: `1px solid ${message.type === 'error' ? '#ffcdd2' : '#c8e6c9'}`,
              fontSize: '13px',
              fontWeight: '500',
              zIndex: 10
            }}>
              {message.text}
            </div>
          )}

          <div style={{
            display: 'grid',
            gridTemplateColumns: '300px 150px 150px 200px 120px auto',
            gap: '15px',
            alignItems: 'end',
            width: '100%'
          }}>
            {/* Company Name with Autocomplete */}
            <div style={{ position: 'relative' }}>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: '600',
                color: '#333',
                fontSize: '13px'
              }}>
                Company Name <span style={{ color: '#f44336' }}>*</span>
              </label>
              <input
                type="text"
                value={companyName}
                onChange={handleCompanyChange}
                onFocus={() => {
                  if (companyName.length > 0 && filteredCompanies.length === 0) {
                    // Re-filter when focus based on Br_Name
                    const filtered = companies.filter(comp => {
                      const companyText = comp.Br_Name || '';
                      return companyText.toString().toLowerCase().includes(companyName.toLowerCase());
                    });
                    setFilteredCompanies(filtered);
                    setShowDropdown(filtered.length > 0);
                  } else if (companyName.length > 0) {
                    setShowDropdown(true);
                  }
                }}
                placeholder="Type company name..."
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '13px',
                  backgroundColor: '#ffffff',
                  outline: 'none'
                }}
                onFocusCapture={(e) => e.target.style.borderColor = '#1976d2'}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ccc';
                  setTimeout(() => setShowDropdown(false), 200);
                }}
              />

              {/* Dropdown List */}
              {showDropdown && filteredCompanies.length > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  maxHeight: '200px',
                  overflowY: 'auto',
                  backgroundColor: '#ffffff',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                  zIndex: 1000,
                  marginTop: '2px'
                }}>
                  {filteredCompanies.map((comp, index) => (
                    <div
                      key={index}
                      onMouseDown={() => handleSelectCompany(comp)}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        borderBottom: '1px solid #f0f0f0',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                      onMouseOut={(e) => e.target.style.backgroundColor = '#ffffff'}
                    >
                      {comp.Br_Name || JSON.stringify(comp)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* From Date */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: '600',
                color: '#333',
                fontSize: '13px'
              }}>
                From Date <span style={{ color: '#f44336' }}>*</span>
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '13px',
                  backgroundColor: '#ffffff',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                onBlur={(e) => e.target.style.borderColor = '#ccc'}
              />
            </div>

            {/* To Date */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: '600',
                color: '#333',
                fontSize: '13px'
              }}>
                To Date <span style={{ color: '#f44336' }}>*</span>
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '13px',
                  backgroundColor: '#ffffff',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                onBlur={(e) => e.target.style.borderColor = '#ccc'}
              />
            </div>

            {/* Report Type Radio Buttons */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '6px',
                fontWeight: '600',
                color: '#333',
                fontSize: '13px'
              }}>
                Report Type <span style={{ color: '#f44336' }}>*</span>
              </label>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center', height: '36px' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="radio"
                    name="reportType"
                    value="pending"
                    checked={reportType === 'pending'}
                    onChange={(e) => setReportType(e.target.value)}
                    style={{ marginRight: '5px', cursor: 'pointer' }}
                  />
                  Pending
                </label>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="radio"
                    name="reportType"
                    value="completed"
                    checked={reportType === 'completed'}
                    onChange={(e) => setReportType(e.target.value)}
                    style={{ marginRight: '5px', cursor: 'pointer' }}
                  />
                  Completed
                </label>
              </div>
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              disabled={loading}
              style={{
                padding: '8px 20px',
                fontSize: '13px',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '500',
                height: '36px'
              }}
              onMouseOver={(e) => !loading && (e.target.style.backgroundColor = '#1565c0')}
              onMouseOut={(e) => !loading && (e.target.style.backgroundColor = '#1976d2')}
            >
              {loading ? 'Searching...' : 'Search'}
            </button>

            {/* Close Button */}
            <button
              onClick={handleClose}
              style={{
                padding: '8px 20px',
                fontSize: '13px',
                backgroundColor: '#666',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: '500',
                height: '36px'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#555'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#666'}
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Report Grid - 80% */}
      <div style={{
        height: '80%',
        padding: '10px'
      }}>
        <div style={{
          height: '100%',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          <div style={{
            backgroundColor: reportType === 'pending' ? '#ff9800' : '#4caf50',
            color: 'white',
            padding: '10px 15px',
            fontWeight: '600',
            fontSize: '14px'
          }}>
            {reportType === 'pending' ? 'Pending Report' : 'Completed Report'} ({gridData.length} records)
          </div>
          <div style={{
            flex: 1,
            overflow: 'auto',
            padding: '10px'
          }}>
            {gridData.length > 0 ? (
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '12px'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#f5f5f5' }}>
                    {Object.keys(gridData[0]).map((key, idx) => (
                      <th key={idx} style={{
                        padding: '8px',
                        textAlign: 'left',
                        borderBottom: '2px solid #e0e0e0',
                        fontWeight: '600',
                        position: 'sticky',
                        top: 0,
                        backgroundColor: '#f5f5f5'
                      }}>
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gridData.map((row, rowIdx) => (
                    <tr key={rowIdx} style={{
                      backgroundColor: rowIdx % 2 === 0 ? '#ffffff' : '#fafafa'
                    }}>
                      {Object.values(row).map((val, colIdx) => (
                        <td key={colIdx} style={{
                          padding: '8px',
                          borderBottom: '1px solid #e0e0e0'
                        }}>
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                color: '#666',
                fontSize: '13px'
              }}>
                No records found. Please select criteria and click Search.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportAccChangSpeciSignature;