
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './ReportUserOperatorChang.css';
import './ReportUserRightButton.css';

// Simple CSV export that opens in Excel
function exportToCSV(rows, filename = 'ReportUserRightTransfer.csv') {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escapeVal = (val) => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    // handle commas, quotes, newlines
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csv = [
    '\uFEFF', // BOM for Excel
    headers.map(escapeVal).join(','),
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

// PDF export function
function exportToPDF(rows) {
  if (!rows || rows.length === 0) return;

  // Create a printable HTML table
  const headers = Object.keys(rows[0]);
  const tableHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>User Right Transfer Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; text-align: center; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .report-info { margin-bottom: 20px; font-size: 14px; }
      </style>
    </head>
    <body>
      <h1>User Right Transfer Report</h1>
      <div class="report-info">
        <p><strong>Generated on:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Total Records:</strong> ${rows.length}</p>
      </div>
      <table>
        <thead>
          <tr>
            ${headers.map(header => `<th>${header}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${headers.map(header => `<td>${row[header] || ''}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  // Open in new window and trigger print
  const newWindow = window.open('', '_blank');
  newWindow.document.write(tableHTML);
  newWindow.document.close();

  // Wait for content to load then print
  newWindow.onload = function () {
    newWindow.print();
    // Optional: Close window after printing
    // newWindow.onafterprint = function() { newWindow.close(); };
  };
}

export default function ReportUserRightTransfer() {
  const navigate = useNavigate();

  // Closes the report and navigates to Dashboard
  function handleClose() {
    navigate('/');
  }

  // Export handler for Excel/CSV
  function handleExportExcel() {
    if (gridData.length > 0) {
      exportToCSV(gridData);
    }
  }

  // Export handler for PDF
  function handleExportPDF() {
    if (gridData.length > 0) {
      exportToPDF(gridData);
    }
  }
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [gridData, setGridData] = useState([]);
  const [error, setError] = useState('');

  const columns = useMemo(() => (gridData.length ? Object.keys(gridData[0]) : []), [gridData]);

  useEffect(() => {
    async function fetchUsers() {
      try {
        setError('');
        const res = await api.get('/api/users');
        const data = res.data;
        // supports either { users: ["A","B"] } or { users: [{User_Name:"A"}] }
        const list = Array.isArray(data.users)
          ? data.users.map((u) => (typeof u === 'string' ? u : u.User_Name)).filter(Boolean)
          : [];
        setUsers(list);
      } catch (err) {
        console.error(err);
        setError('Unable to load users. Please try again.');
      }
    }
    fetchUsers();
  }, []);

  const handleShow = async () => {
    setError('');
    setGridData([]);

    if (!selectedUser) {
      setError('Please select a user.');
      return;
    }
    if (!fromDate || !toDate) {
      setError('Please select FromDate and ToDate.');
      return;
    }
    if (fromDate > toDate) {
      setError('FromDate cannot be after ToDate.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/userright-transfer', {
        user: selectedUser,
        fromDate, // 'YYYY-MM-DD'
        toDate,   // 'YYYY-MM-DD'
      });
      const data = res.data;
      const rows = Array.isArray(data.rows) ? data.rows : [];
      setGridData(rows);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-user-operator-container">
      <div style={{ fontSize: '1rem', color: '#6d4c41', fontWeight: 'bold', padding: '.5rem', background: '#efebe9' }}>


        User Right Transfer Report
      </div>
      <div className="report-user-operator-form">
        {/* First Row: Dropdown and Date inputs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'end' }}>
          <div style={{ flex: '1' }}>
            <label className="report-user-operator-label">Name Users</label>
            <select
              className="report-user-operator-select"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">-- Select User --</option>
              {users.map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: '1' }}>
            <label className="report-user-operator-label">FromDate</label>
            <input
              className="report-user-operator-input"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ flex: '1' }}>
            <label className="report-user-operator-label">ToDate</label>
            <input
              className="report-user-operator-input"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {/* Second Row: All Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', justifyContent: 'center' }}>
          <button
            className="green-btn wide-btn"
            onClick={handleShow}
            disabled={loading || !selectedUser}
            style={{ opacity: loading || !selectedUser ? 0.5 : 1, pointerEvents: loading || !selectedUser ? 'none' : 'auto' }}
          >
            {loading ? 'Loading...' : 'Show'}
          </button>
          <button
            className="red-blink-btn wide-btn"
            onClick={handleClose}
          >
            Close
          </button>
          <button
            className="blue-btn wide-btn"
            onClick={handleExportExcel}
            disabled={gridData.length === 0}
            style={{ opacity: gridData.length === 0 ? 0.5 : 1 }}
          >
            Export Excel
          </button>
          <button
            className="yellow-btn wide-btn"
            onClick={handleExportPDF}
            disabled={gridData.length === 0}
            style={{ opacity: gridData.length === 0 ? 0.5 : 1 }}
          >
            Export PDF
          </button>
        </div>
        {error && (
          <div className="report-user-operator-error">{error}</div>
        )}
        {gridData.length > 0 && (
          <div className="report-user-operator-table-container">
            <div className="report-user-operator-table-header">
              <div className="report-user-operator-table-title">Rows: {gridData.length}</div>
            </div>
            <div className="report-user-operator-table-wrapper">
              <table className="report-user-operator-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gridData.map((row, idx) => (
                    <tr key={idx}>
                      {columns.map((col) => (
                        <td key={col}>
                          {row[col] === null || row[col] === undefined ? '' : String(row[col])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {!gridData.length && !loading && (
          <div className="report-user-operator-no-data">No data to display.</div>
        )}
      </div>
    </div>
  );
}



