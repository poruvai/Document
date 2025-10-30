import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReportUserOperatorChang.css';
import './Button3D.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function ReportReopenAccDtls() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(''); // Empty to show all records initially
  const [refNo, setRefNo] = useState('');
  const [debouncedRefNo, setDebouncedRefNo] = useState('');
  const [reports, setReports] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  const observer = useRef();
  const lastReportElementRef = useCallback(node => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  // OPTIMIZATION: Debounce RefNo input to avoid too many API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedRefNo(refNo);
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timer);
  }, [refNo]);

  // Fetch reports when filters change
  useEffect(() => {
    setReports([]);
    setPage(1);
    setHasMore(true);
  }, [status, debouncedRefNo]);

  // Fetch reports when page changes
  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      setError('');

      try {
        console.log('Fetching reports with:', {
          refNo: debouncedRefNo.trim() || '',
          status: status,
          page: page,
          pageSize: 10
        });

        const response = await fetch(`${API_BASE}/api/requirement-report`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            refNo: debouncedRefNo.trim() || '',
            status: status,
            page: page,
            pageSize: 10
          }),
        });

        const result = await response.json();
        console.log('API Response:', result);

        if (result.success && Array.isArray(result.rows)) {
          console.log('Received rows:', result.rows.length);
          if (page === 1) {
            setReports(result.rows);
          } else {
            setReports(prev => [...prev, ...result.rows]);
          }
          // Use hasMore from backend instead of calculating
          setHasMore(result.hasMore !== undefined ? result.hasMore : result.rows.length === 10);
        } else {
          console.log('API returned non-success or invalid data:', result);
          setError(result.message || 'Failed to fetch reports.');
          setHasMore(false);
        }
      } catch (err) {
        console.error('Error fetching reports:', err);
        setError('Error fetching reports. Please try again.');
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [page, status, debouncedRefNo]);

  const handleClose = () => {
    navigate('/dashboard');
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        fontSize: '1rem',
        color: '#0d47a1',
        fontWeight: 'bold',
        padding: '1rem',
        background: '#e3f2fd',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <span>Requirement Report </span>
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

      {/* Filter Section */}
      <div style={{
        maxWidth: '600px',
        margin: '30px auto',
        padding: '30px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'grid', gap: '20px' }}>
          {/* Status Dropdown */}
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              Status:
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '16px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          {/* RefNo Text Field */}
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: 'bold',
              color: '#333'
            }}>
              RefNo:
              {refNo !== debouncedRefNo && (
                <span style={{
                  marginLeft: '10px',
                  fontSize: '12px',
                  color: '#ff9800',
                  fontWeight: 'normal'
                }}>
                  (typing...)
                </span>
              )}
            </label>
            <input
              type="text"
              value={refNo}
              onChange={(e) => setRefNo(e.target.value)}
              placeholder="Enter Reference Number"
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
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          maxWidth: '800px',
          margin: '20px auto',
          padding: '15px',
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '6px',
          color: '#721c24'
        }}>
          {error}
        </div>
      )}

      {/* Infinite Scroll Report Feed */}
      <div style={{
        maxWidth: '800px',
        margin: '20px auto',
        paddingBottom: '40px'
      }}>
        {reports.map((report, index) => {
          const isLast = reports.length === index + 1;
          return (
            <div
              key={`${report.RefNo}-${index}`}
              ref={isLast ? lastReportElementRef : null}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
              }}
            >
              {/* Report Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '15px',
                paddingBottom: '15px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                <div>
                  <h3 style={{
                    margin: '0 0 5px 0',
                    color: '#0d47a1',
                    fontSize: '1.2rem'
                  }}>
                    {report.RefNo || 'N/A'}
                  </h3>
                  <span style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    backgroundColor: report.Status === 'Closed' ? '#4caf50' : '#ff9800',
                    color: '#fff'
                  }}>
                    {report.Status || 'Unknown'}
                  </span>
                </div>
                <div style={{ color: '#666', fontSize: '14px' }}>
                  {report.RgDate || ''}
                </div>
              </div>

              {/* Report Content */}
              <div style={{ marginBottom: '15px' }}>
                {Object.entries(report).map(([key, value]) => {
                  if (key === 'RefNo' || key === 'Status' || key === 'RgDate' || !value) return null;
                  return (
                    <div key={key} style={{ marginBottom: '10px' }}>
                      <strong style={{ color: '#555', fontSize: '14px' }}>
                        {key}:
                      </strong>
                      <span style={{ marginLeft: '8px', color: '#333', fontSize: '14px' }}>
                        {value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div style={{
            textAlign: 'center',
            padding: '20px',
            color: '#666'
          }}>
            <div style={{
              display: 'inline-block',
              width: '40px',
              height: '40px',
              border: '4px solid #f3f3f3',
              borderTop: '4px solid #0d47a1',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
            <style>
              {`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}
            </style>
            <p style={{ marginTop: '10px' }}>Loading more...</p>
          </div>
        )}

        {/* No Results */}
        {!loading && reports.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            color: '#666'
          }}>
            No reports found. Try adjusting your filters.
          </div>
        )}

        {/* End of Results */}
        {!loading && !hasMore && reports.length > 0 && (
          <div style={{
            textAlign: 'center',
            padding: '20px',
            color: '#999'
          }}>
            No more reports to load
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportReopenAccDtls;