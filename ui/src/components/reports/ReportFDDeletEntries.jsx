import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReportUserOperatorChang.css';
import './ReportUserRightButton.css';

// Change this if your backend is running elsewhere
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Excel export function
function exportToExcel(rows, filename = 'FDDeleteEntriesReport.csv') {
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
    '\uFEFF', // BOM for UTF-8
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

// PDF export function
function exportToPDF(rows) {
  if (!rows || rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const tableHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>FD Delete Entries Report</title>
      <style>
        @page {
          size: A4 landscape;
          margin: 10mm;
        }
        body { 
          font-family: Arial, sans-serif; 
          margin: 0; 
          padding: 10px;
          font-size: 10px;
        }
        h1 { 
          color: #333; 
          text-align: center; 
          margin-bottom: 15px; 
          font-size: 16px;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-top: 15px;
          table-layout: fixed;
        }
        th, td { 
          border: 1px solid #333; 
          padding: 3px 2px; 
          text-align: left; 
          font-size: 8px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        th { 
          background-color: #e0e0e0; 
          font-weight: bold;
          font-size: 9px;
        }
        tr:nth-child(even) { 
          background-color: #f9f9f9; 
        }
        .report-info { 
          margin-bottom: 15px; 
          font-size: 10px; 
          display: flex;
          justify-content: space-between;
        }
        .column-width {
          width: ${Math.floor(100 / headers.length)}%;
        }
      </style>
    </head>
    <body>
      <h1>FD Delete Entries Report</h1>
      <div class="report-info">
        <div><strong>Generated:</strong> ${new Date().toLocaleString()}</div>
        <div><strong>Total Records:</strong> ${rows.length}</div>
      </div>
      <table>
        <thead>
          <tr>
            ${headers.map(header => `<th class="column-width">${header}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${headers.map(header => `<td class="column-width">${row[header] || ''}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const newWindow = window.open('', '_blank');
  newWindow.document.write(tableHTML);
  newWindow.document.close();

  setTimeout(() => {
    newWindow.print();
  }, 250);
}

function ReportFDDeletEntries() {
  const navigate = useNavigate();

  // State variables
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [gridData, setGridData] = useState([]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 25;

  // Fetch branches on component mount
  useEffect(() => {
    async function fetchBranches() {
      try {
        setError('');
        const res = await fetch(`${API_BASE}/api/branches`);
        if (!res.ok) throw new Error(`Failed to load branches (${res.status})`);
        const data = await res.json();
        const list = Array.isArray(data.branches) ? data.branches : [];
        // Convert string array to objects with BranchName property
        const branchObjects = list.map(branch => ({ BranchName: branch }));
        setBranches([{ BranchName: 'ALL' }, ...branchObjects]);
      } catch (err) {
        console.error(err);
        setError('Unable to load branches. Please try again.');
      }
    }
    fetchBranches();
  }, []);

  // Handle Show button click
  const handleShow = async () => {
    setError('');
    setGridData([]);

    if (!selectedBranch || !fromDate || !toDate) {
      setError('Please fill all required fields: Branch, From Date, and To Date.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/fd-delete-entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchName: selectedBranch,
          fromDate,
          toDate,
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload?.message || `Failed to load report (${res.status})`);
      }

      const data = await res.json();
      const rows = Array.isArray(data.rows) ? data.rows : [];
      setGridData(rows);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load report.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Close button click
  const handleClose = () => {
    navigate('/dashboard');
  };

  // Handle Excel export
  const handleExportExcel = () => {
    if (gridData.length === 0) {
      setError('No data to export.');
      return;
    }
    exportToExcel(gridData, 'SuspiciousCashTransReport.csv');
  };

  // Handle PDF export
  const handleExportPDF = () => {
    if (gridData.length === 0) {
      setError('No data to export.');
      return;
    }
    exportToPDF(gridData);
  };

  // Get columns for grid
  const columns = gridData.length > 0 ? Object.keys(gridData[0]) : [];

  // Pagination logic
  const totalPages = Math.ceil(gridData.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const currentData = gridData.slice(startIndex, endIndex);

  // Reset to first page when new data loads
  useEffect(() => {
    setCurrentPage(1);
  }, [gridData]);

  return (
    <div className="report-user-operator-container">
      {/* Keep the original heading */}
      <div style={{ fontSize: '1rem', color: '#6d4c41', fontWeight: 'bold', padding: '1rem', background: '#efebe9' }}>
        FD Delete Entries Report
      </div>

      <div className="report-user-operator-form">
        {/* First Row: Branch Name, Section, Scheme */}
        <div style={{ display: 'flex', gap: '.8rem', marginBottom: '1rem', alignItems: 'end' }}>
          <div style={{ flex: '1' }}>
            <label className="report-user-operator-label">Branch Name</label>
            <select
              className="report-user-operator-select"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              style={{ width: '95%' }}
            >
              <option value="">-- Select Branch --</option>
              {branches.map((branch, index) => (
                <option key={index} value={branch.BranchName}>{branch.BranchName}</option>
              ))}
            </select>
          </div>
          <div style={{ flex: '1' }}>
            <label className="report-user-operator-label">From Date</label>
            <input
              className="report-user-operator-input"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={{ width: '95%' }}
            />
          </div>
          <div style={{ flex: '1' }}>
            <label className="report-user-operator-label">To Date</label>
            <input
              className="report-user-operator-input"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{ width: '95%' }}
            />
          </div>
        </div>

        {/* Second Row: Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem', justifyContent: 'center' }}>
          <button
            className="green-btn wide-btn"
            onClick={handleShow}
            disabled={loading || !selectedBranch || !fromDate || !toDate}
            style={{ opacity: loading || !selectedBranch || !fromDate || !toDate ? 0.5 : 1 }}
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

        {/* Error Display */}
        {error && (
          <div style={{ color: 'red', marginBottom: '1rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        {/* Grid Display */}
        {gridData.length > 0 && (
          <div className="report-user-operator-table-container">
            <div className="report-user-operator-table-header">

            </div>
            <div className="report-user-operator-table-wrapper" style={{
              overflowX: 'auto',
              overflowY: 'auto',
              width: '110%',
              maxWidth: '1150px', // Maximum width for 10 columns (75px each)
              maxHeight: '370px',
              border: '1px solid #ddd',
              borderRadius: '3px',
              margin: '0 auto'
            }}>
              <table className="report-user-operator-table" style={{
                width: `${Math.max(columns.length * 75, 750)}px`, // Dynamic width based on column count
                minWidth: '800', // Minimum width to show 10 columns
                whiteSpace: 'nowrap',
                tableLayout: 'fixed',
                borderCollapse: 'collapse'
              }}>
                <thead style={{ position: 'sticky', top: 0, backgroundColor: '#f8f9fa', zIndex: 1 }}>
                  <tr>
                    {columns.map((col) => (
                      <th key={col} style={{
                        width: '50px',
                        maxWidth: '50px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        padding: '8px',
                        borderBottom: '2px solid #ddd',
                        fontSize: '0.75rem'
                      }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentData.map((row, idx) => (
                    <tr key={startIndex + idx}>
                      {columns.map((col) => (
                        <td key={col} style={{
                          width: '75px',
                          maxWidth: '75px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          padding: '8px',
                          fontSize: '0.75rem'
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
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '.5rem',
                borderTop: '1px solid #ddd'
              }}>
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #ddd',
                    background: currentPage === 1 ? '#f5f5f5' : '#fff',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  First
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #ddd',
                    background: currentPage === 1 ? '#f5f5f5' : '#fff',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  Previous
                </button>
                <span style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #ddd',
                  background: '#f0f0f0',
                  borderRadius: '4px'
                }}>
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #ddd',
                    background: currentPage === totalPages ? '#f5f5f5' : '#fff',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  Next
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #ddd',
                    background: currentPage === totalPages ? '#f5f5f5' : '#fff',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  Last
                </button>
              </div>
            )}
          </div>
        )}

        {!gridData.length && !loading && (
          <div className="report-user-operator-no-data">No data to display.</div>
        )}
      </div>
    </div>
  );
}

export default ReportFDDeletEntries;