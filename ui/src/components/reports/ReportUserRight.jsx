

import React, { useEffect, useState } from 'react';
import './ReportUserOperatorChang.css';
import './Button3D.css';
import './ReportUserRight.css';
import './ReportUserRightButton.css';
import { useNavigate } from 'react-router-dom';


function ReportUserRight() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [gridData, setGridData] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(20);
  const navigate = useNavigate();

  // Fetch users for dropdown
  useEffect(() => {
    async function fetchUsers() {
      try {
        setError('');
        const res = await fetch('/api/Users');
        const data = await res.json();
        setUsers(data.users || []);
      } catch {
        setError('Unable to load users.');
      }
    }
    fetchUsers();
  }, []);

  // Export to CSV
  function exportToCSV(rows, filename = 'ReportUserRight.csv') {
    if (!rows || rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const escapeVal = (val) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const csv = [
      '\uFEFF',
      headers.join(','),
      ...rows.map((row) => headers.map((h) => escapeVal(row[h])).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Show report (calls backend API which runs Exec AuditUserrightRpt_Sp 'Users')
  async function handleShow() {
    setError('');
    setGridData([]);
    if (!selectedUser) {
      setError('Please select a user.');
      return;
    }
    setLoading(true);
    try {
      console.log('Selected user sent to API:', selectedUser);
      const res = await fetch('/api/userright', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: selectedUser }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch report');
      setGridData(data.rows || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch report.');
    } finally {
      setLoading(false);
    }
  }

  // Close and navigate to Dashboard
  function handleClose() {
    navigate('/dashboard');
  }

  // Get columns for grid
  const columns = gridData.length > 0 ? Object.keys(gridData[0]) : [];

  // Filter grid data based on search text
  const filteredData = gridData.filter(row => {
    if (!searchText) return true;
    return columns.some(col => {
      const value = row[col];
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(searchText.toLowerCase());
    });
  });

  // Reset page to 1 when search text changes
  useEffect(() => {
    setPage(1);
  }, [searchText]);

  // Reset page to 1 when new data is loaded
  useEffect(() => {
    setPage(1);
  }, [gridData]);

  return (
    <div>
      {/* Heading (do not change) */}
      <div style={{ fontSize: '1rem', color: '#6d4c41', fontWeight: 'bold', padding: '.5rem', background: '#efebe9' }}>
        User  Right wise Report
      </div>

      <div className="max-w-4xl mx-auto mt-4 bg-white rounded-lg shadow p-6">
        {/* User Dropdown */}
        <div className="dropdown-row" style={{ marginBottom: '1.2rem' }}>
          <label className="dropdown-label">Name Users</label>
          <select
            className="user-dropdown"
            value={selectedUser}
            onChange={e => setSelectedUser(e.target.value)}
          >
            <option value="">-- Select User --</option>
            {users.map(u => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>

        {/* Buttons */}
        <div className="dropdown-btns" style={{ marginBottom: '1.2rem' }}>
          <button
            className="green-btn wide-btn mr-2"
            onClick={handleShow}
            disabled={loading || !selectedUser}
            style={{ opacity: loading || !selectedUser ? 0.5 : 1, pointerEvents: loading || !selectedUser ? 'none' : 'auto' }}
          >
            {loading ? 'Loading...' : 'Show'}
          </button>
          <button
            className="red-blink-btn wide-btn mr-2"
            onClick={handleClose}
          >
            Close
          </button>
          {gridData.length > 0 && (
            <button
              className="blue-btn wide-btn"
              style={{ marginRight: 0 }}
              onClick={() => exportToCSV(gridData)}
            >
              Export Excel
            </button>
          )}
        </div>

        {/* Error */}
        {error && <div className="mb-4 text-red-600 font-semibold">{error}</div>}

        {/* Search Input - Only show when there's data */}
        {gridData.length > 0 && (
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-3" style={{ color: '#6d4c41', fontSize: '1rem' }}>
              Search in grid data:
            </label>
            <div className="relative">
              <input
                type="text"
                className="search-input-field"
                style={{
                  width: '100%',
                  padding: '8px 10px 8px 35px',
                  border: '2px solid #d7ccc8',
                  borderRadius: '10px',
                  fontSize: '10px',
                  fontWeight: '300',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8f6f4 100%)',
                  boxShadow: '0 4px 12px rgba(109, 76, 65, 0.1)',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                placeholder="Enter text to search across all columns..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onFocus={(e) => {
                  e.target.style.borderColor = '#6d4c41';
                  e.target.style.boxShadow = '0 6px 20px rgba(109, 76, 65, 0.2)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#d7ccc8';
                  e.target.style.boxShadow = '0 4px 12px rgba(109, 76, 65, 0.1)';
                  e.target.style.transform = 'translateY(0)';
                }}
              />
              <div
                className="absolute left-3 top-1/2 transform -translate-y-1/2"
                style={{
                  fontSize: '18px',
                  color: '#8d6e63',
                  pointerEvents: 'none'
                }}
              >

              </div>
            </div>
            {searchText && (
              <p className="mt-3 text-sm font-medium" style={{ color: '#6d4c41' }}>
                📊 Found <span style={{
                  background: 'linear-gradient(135deg, #6d4c41 0%, #8d6e63 100%)',
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontWeight: 'bold'
                }}>{filteredData.length}</span> of <span style={{ color: '#8d6e63' }}>{gridData.length}</span> records
              </p>
            )}
          </div>
        )}

        {/* Report Grid */}
        {gridData.length > 0 && (
          <>
            <div style={{
              overflowX: 'auto',
              overflowY: 'auto',
              maxWidth: '1200px',
              maxHeight: '800px', // Increased height to show more rows
              border: '1px solid #ddd',
              borderRadius: '4px',
              margin: '0 auto'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '10px', // Very small font
                tableLayout: 'fixed'
              }}>
                <thead style={{
                  background: '#d7ccc8',
                  position: 'sticky',
                  top: 0,
                  zIndex: 1
                }}>
                  <tr>
                    {columns.map(col => (
                      <th key={col} style={{
                        width: '80px', // Very small column width
                        maxWidth: '80px',
                        padding: '4px 2px', // Very small padding
                        textAlign: 'left',
                        fontWeight: 'bold',
                        fontSize: '9px', // Very small header font
                        color: '#3e2723',
                        border: '1px solid #ccc',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredData.slice((page - 1) * rowsPerPage, page * rowsPerPage).map((row, idx) => (
                    <tr key={idx + (page - 1) * rowsPerPage} style={{
                      backgroundColor: idx % 2 === 0 ? '#fff' : '#f9f9f9'
                    }}>
                      {columns.map(col => (
                        <td key={col} style={{
                          width: '80px', // Very small cell width
                          maxWidth: '80px',
                          padding: '2px 1px', // Very small padding
                          fontSize: '9px', // Very small font
                          color: '#333',
                          border: '1px solid #eee',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {row[col] === null || row[col] === undefined ? '' : String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination Controls */}
            <div className="flex items-center justify-center gap-3 mt-2">
              <button
                className="px-3 py-1 bg-blue-200 rounded disabled:opacity-40"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >Prev</button>
              <span>Page {page} of {Math.ceil(filteredData.length / rowsPerPage)}</span>
              <button
                className="px-3 py-1 bg-blue-200 rounded disabled:opacity-40"
                onClick={() => setPage(p => Math.min(Math.ceil(filteredData.length / rowsPerPage), p + 1))}
                disabled={page === Math.ceil(filteredData.length / rowsPerPage)}
              >Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ReportUserRight;
