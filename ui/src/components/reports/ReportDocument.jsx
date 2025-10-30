import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import './ReportUserOperatorChang.css';
import './Button3D.css';

function ReportDocument() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchText, setSearchText] = useState('');
  const [allResults, setAllResults] = useState([]); // Store all fetched results
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState(null); // For detail view
  const recordsPerPage = 100; // Show 100 records per page

  // Memoized filtered results - only recalculate when searchText or allResults change
  const filteredResults = useMemo(() => {
    if (!searchText.trim()) {
      return allResults;
    }

    const searchLower = searchText.toLowerCase();
    return allResults.filter(row => {
      return Object.values(row).some(val => {
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(searchLower);
      });
    });
  }, [searchText, allResults]);

  // Paginated results - only render current page
  const paginatedResults = useMemo(() => {
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return filteredResults.slice(startIndex, endIndex);
  }, [filteredResults, currentPage]);

  const totalPages = Math.ceil(filteredResults.length / recordsPerPage);

  // Client-side search filter
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchText(value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFetch = async () => {
    const username = user?.username || user?.Name;

    if (!username) {
      setMessage({ type: 'error', text: 'User not logged in.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });
    setSearchText(''); // Clear search text
    setCurrentPage(1); // Reset to first page

    try {
      const response = await api.get(
        `/api/documents/fetch?user=${encodeURIComponent(username)}`
      );
      const result = response.data;

      if (result.success) {
        setAllResults(result.data || []);
        if (!result.data || result.data.length === 0) {
          setMessage({ type: 'info', text: 'No documents found.' });
        } else {
          setMessage({ type: 'success', text: `Loaded ${result.data.length} records successfully.` });
        }
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to fetch documents.' });
        setAllResults([]);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setMessage({ type: 'error', text: 'Error fetching documents. Please try again.' });
      setAllResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    navigate('/dashboard');
  };

  const handleRowClick = (row) => {
    setSelectedRow(row);
  };

  const handleCloseDetail = () => {
    setSelectedRow(null);
  };

  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#f5f5f5'
    }}>
      {/* Detail View Modal */}
      {selectedRow && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '20px',
            maxWidth: '800px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              borderBottom: '2px solid #1976d2',
              paddingBottom: '10px'
            }}>
              <h3 style={{ margin: 0, color: '#1976d2' }}>Record Details</h3>
              <button
                onClick={handleCloseDetail}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#d32f2f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Close
              </button>
            </div>
            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              {Object.entries(selectedRow).map(([key, value], index) => (
                <div key={index} style={{
                  display: 'flex',
                  padding: '12px',
                  backgroundColor: index % 2 === 0 ? '#f8f9fa' : '#ffffff',
                  borderRadius: '4px',
                  marginBottom: '8px'
                }}>
                  <div style={{
                    fontWeight: '600',
                    color: '#1976d2',
                    minWidth: '200px',
                    paddingRight: '20px'
                  }}>
                    {key}:
                  </div>
                  <div style={{
                    flex: 1,
                    color: '#333',
                    wordBreak: 'break-word'
                  }}>
                    {value !== null && value !== undefined ? String(value) : '-'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
            letterSpacing: '0.5px'
          }}>
            Document Search
          </h2>
        </div>

        {/* Search Input Section */}
        <div style={{
          flex: 1,
          padding: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}>
          {/* Fetch Button */}
          <button
            onClick={handleFetch}
            className="button-3d"
            style={{
              marginTop: '20px',
              padding: '10px 30px',
              backgroundColor: '#2e7d32',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              boxShadow: '0 3px 6px rgba(0,0,0,0.16)',
              transition: 'all 0.3s ease'
            }}
          >
            Fetch
          </button>

          {/* Search Text Input */}
          <div style={{ flex: 1, maxWidth: '600px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontWeight: '600',
              color: '#333',
              fontSize: '13px'
            }}>
              Search <span style={{ color: '#f44336' }}>*</span>
            </label>
            <input
              type="text"
              value={searchText}
              onChange={handleSearchChange}
              placeholder="Type to search documents..."
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '2px solid #ccc',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: '#ffffff',
                outline: 'none',
                transition: 'border-color 0.3s ease',
              }}
              onFocus={(e) => e.target.style.borderColor = '#1976d2'}
              onBlur={(e) => e.target.style.borderColor = '#ccc'}
            />
          </div>

          {/* Close Button */}
          <button
            onClick={handleClose}
            className="button-3d"
            style={{
              marginTop: '20px',
              padding: '10px 30px',
              backgroundColor: '#d32f2f',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px',
              boxShadow: '0 3px 6px rgba(0,0,0,0.16)',
              transition: 'all 0.3s ease'
            }}
          >
            Close
          </button>
        </div>

        {/* Message Display */}
        {message.text && (
          <div style={{
            padding: '8px 20px',
            backgroundColor: message.type === 'error' ? '#ffebee' :
              message.type === 'success' ? '#e8f5e9' : '#e3f2fd',
            color: message.type === 'error' ? '#c62828' :
              message.type === 'success' ? '#2e7d32' : '#1565c0',
            fontSize: '13px',
            fontWeight: '500'
          }}>
            {message.text}
          </div>
        )}
      </div>

      {/* Results Section - 80% */}
      <div style={{
        height: '80%',
        padding: '20px',
        overflow: 'auto',
        backgroundColor: '#fafafa'
      }}>
        {loading ? (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%'
          }}>
            <div style={{
              fontSize: '16px',
              color: '#666',
              fontWeight: '500'
            }}>
              Searching...
            </div>
          </div>
        ) : filteredResults.length > 0 ? (
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden'
          }}>
            <div style={{
              overflowY: 'auto',
              maxHeight: 'calc(80vh - 150px)'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
                tableLayout: 'fixed'
              }}>
                <thead>
                  <tr style={{
                    backgroundColor: '#1976d2',
                    color: 'white',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10
                  }}>
                    {filteredResults[0] && Object.keys(filteredResults[0]).map((key, index) => (
                      <th key={index} style={{
                        padding: '12px 15px',
                        textAlign: 'left',
                        fontWeight: '600',
                        fontSize: '13px',
                        borderRight: '1px solid rgba(255,255,255,0.2)',
                        wordWrap: 'break-word',
                        width: key.toLowerCase().includes('slno') ? '80px' : 'auto'
                      }}>
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedResults.map((row, rowIndex) => (
                    <tr key={rowIndex} style={{
                      backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#f8f9fa',
                      transition: 'background-color 0.2s ease'
                    }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e3f2fd'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = rowIndex % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                    >
                      {Object.entries(row).map(([key, value], colIndex) => (
                        <td key={colIndex} style={{
                          padding: '10px 15px',
                          borderBottom: '1px solid #e0e0e0',
                          borderRight: '1px solid #f0f0f0',
                          color: key.toLowerCase().includes('slno') ? '#1976d2' : '#333',
                          wordWrap: 'break-word',
                          whiteSpace: 'normal',
                          lineHeight: '1.6',
                          cursor: key.toLowerCase().includes('slno') ? 'pointer' : 'default',
                          fontWeight: key.toLowerCase().includes('slno') ? '600' : 'normal',
                          textDecoration: key.toLowerCase().includes('slno') ? 'underline' : 'none'
                        }}
                          onClick={() => {
                            if (key.toLowerCase().includes('slno')) {
                              handleRowClick(row);
                            }
                          }}
                        >
                          {value !== null && value !== undefined ? String(value) : ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div style={{
              padding: '12px 20px',
              backgroundColor: '#f5f5f5',
              borderTop: '1px solid #e0e0e0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{
                fontSize: '13px',
                color: '#666',
                fontWeight: '500'
              }}>
                Showing {((currentPage - 1) * recordsPerPage) + 1} to {Math.min(currentPage * recordsPerPage, filteredResults.length)} of {filteredResults.length} records
                {searchText && allResults.length !== filteredResults.length && ` (filtered from ${allResults.length})`}
              </div>

              <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === 1 ? '#e0e0e0' : '#1976d2',
                    color: currentPage === 1 ? '#999' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                >
                  First
                </button>

                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === 1 ? '#e0e0e0' : '#1976d2',
                    color: currentPage === 1 ? '#999' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                >
                  Previous
                </button>

                <span style={{
                  padding: '6px 12px',
                  backgroundColor: '#fff',
                  border: '1px solid #e0e0e0',
                  borderRadius: '4px',
                  fontSize: '12px',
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
                    backgroundColor: currentPage === totalPages ? '#e0e0e0' : '#1976d2',
                    color: currentPage === totalPages ? '#999' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                >
                  Next
                </button>

                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: currentPage === totalPages ? '#e0e0e0' : '#1976d2',
                    color: currentPage === totalPages ? '#999' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                >
                  Last
                </button>
              </div>
            </div>
          </div>
        ) : allResults.length > 0 ? (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            color: '#999',
            fontSize: '15px'
          }}>
            No matching results found
          </div>
        ) : (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            color: '#999',
            fontSize: '15px'
          }}>
            Type in the search box to find documents
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportDocument;
