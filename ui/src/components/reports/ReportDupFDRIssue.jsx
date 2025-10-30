
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import './ReportUserOperatorChang_Standard.css';
import './Button3D.css';

const ReportDupFDRIssue = () => {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  // State management
  const [user, setUser] = useState('');
  const [refNo, setRefNo] = useState('');
  const [rows, setRows] = useState([]);
  const [assignedToOptions, setAssignedToOptions] = useState([]);
  const [assignedToSelections, setAssignedToSelections] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // Show 20 rows per page

  // Modal state for Assignee's Demand
  const [showDemandModal, setShowDemandModal] = useState(false);
  const [demandText, setDemandText] = useState('');
  const [currentRow, setCurrentRow] = useState(null);
  const [demandLoading, setDemandLoading] = useState(false);

  // Auto-fill username from authenticated user
  useEffect(() => {
    if (authUser && authUser.username) {
      setUser(authUser.username);
    }
  }, [authUser]);

  // Fetch AssignedTo dropdown options on component mount - optimized
  const fetchAssignedToUsers = useCallback(async () => {
    try {
      console.log('Fetching users from API');

      const res = await api.get('/api/assignee/users');
      const data = res.data;
      console.log('AssignedTo users response:', data);
      console.log('First user object:', data.users?.[0]);

      if (data.success && Array.isArray(data.users)) {
        setAssignedToOptions(data.users);
        console.log(`Loaded ${data.users.length} users`);
        console.log('Sample user data:', data.users.slice(0, 3));
      }
    } catch (err) {
      console.error('Error fetching assigned-to users:', err);
    }
  }, []);

  // Fetch requirements using stored procedure: Exec Requirement_Sp 'RefNo','1'
  const fetchRequirements = useCallback(async (searchRefNo) => {
    setLoading(true);
    setError('');
    setCurrentPage(1); // Reset to first page on new search
    try {
      console.log('Fetching requirements for RefNo:', searchRefNo);

      const res = await api.get(`/api/assignee/requirements?refNo=${searchRefNo}`);
      const data = res.data;
      console.log('Requirements response:', data);

      if (data.success && Array.isArray(data.rows)) {
        setRows(data.rows);
        console.log(`Loaded ${data.rows.length} requirements`);
      } else {
        setError(data.message || 'Failed to fetch requirements.');
      }
    } catch (err) {
      console.error('Error fetching requirements:', err);
      setError(`Unable to load requirements: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignedToUsers();
  }, [fetchAssignedToUsers]);

  // Auto-load grid data on component mount
  useEffect(() => {
    fetchRequirements('');
  }, [fetchRequirements]);

  // Handle search button click
  const handleSearch = useCallback(() => {
    fetchRequirements(refNo);
  }, [refNo, fetchRequirements]);

  // Handle dropdown change per row
  const handleAssignedToChange = useCallback((slno, value) => {
    setAssignedToSelections(prev => ({ ...prev, [slno]: value }));
  }, []);

  // Handle Assign button click - Open modal
  const handleAssign = async (row) => {
    setError('');
    const assignedTo = assignedToSelections[row.RefNo] || row.AssignedTo || '';

    if (!assignedTo) {
      setError('Please select a user from the AssignedTo dropdown.');
      return;
    }

    if (!user) {
      setError('User is not available. Please login again.');
      return;
    }

    // Open modal for Assignee's Demand
    setCurrentRow(row);
    setDemandText('');
    setShowDemandModal(true);
  };

  // Handle demand submission
  const handleDemandSubmit = async () => {
    if (!demandText.trim()) {
      alert('Please enter Assignee\'s Demand');
      return;
    }

    setDemandLoading(true);
    try {
      // First call: Exec AssineeRequirementUpdate_Sp @RefNo, @DemandText
      console.log('Updating demand:', { refNo: currentRow.RefNo, demand: demandText });

      const demandRes = await api.post('/api/assignee/update-demand', {
        refNo: currentRow.RefNo,
        demand: demandText
      });

      const demandData = demandRes.data;
      console.log('Demand update response:', demandData);

      // Second call: Original assign logic
      const assignedTo = assignedToSelections[currentRow.RefNo] || currentRow.AssignedTo || '';
      console.log('Assigning requirement:', { refNo: currentRow.RefNo, assignedTo, assignee: user });

      const assignRes = await api.post('/api/assignee/assign', {
        refNo: currentRow.RefNo,
        assignedTo: assignedTo,
        assignee: user
      });

      const assignData = assignRes.data;
      console.log('Assign response:', assignData);

      if (assignData.success) {
        alert('Assigned successfully!');
        setShowDemandModal(false);
        setDemandText('');
        setCurrentRow(null);
        // Refresh the grid
        fetchRequirements(refNo);
      } else {
        alert(assignData.message || 'Failed to assign requirement.');
      }
    } catch (err) {
      console.error('Error in assignment process:', err);
      alert(`Unable to complete assignment: ${err.message}`);
    } finally {
      setDemandLoading(false);
    }
  };

  // Handle close button
  const handleClose = () => {
    navigate('/dashboard');
  };

  // Memoize paginated rows
  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return rows.slice(startIndex, startIndex + itemsPerPage);
  }, [rows, currentPage, itemsPerPage]);

  const totalPages = useMemo(() =>
    Math.ceil(rows.length / itemsPerPage),
    [rows.length, itemsPerPage]
  );

  // Memoized TableRow component
  const TableRow = React.memo(({ row, index }) => (
    <tr style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa', transition: 'background-color 0.2s' }}
      onMouseOver={e => e.currentTarget.style.backgroundColor = '#f0f0f0'}
      onMouseOut={e => e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#fff' : '#fafafa'}
    >
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.Cmp_Code}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.RefNo}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.RgDate}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.Screen}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.Url}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.Descritpion}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.Tester}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>{row.Assignee}</td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', color: '#333', fontSize: '13px' }}>
        <select
          value={assignedToSelections[row.RefNo] || row.AssignedTo || ''}
          onChange={e => handleAssignedToChange(row.RefNo, e.target.value)}
          style={{
            padding: '6px 8px',
            fontSize: '13px',
            border: '1px solid #ccc',
            borderRadius: '3px',
            outline: 'none',
            minWidth: '150px',
            cursor: 'pointer'
          }}
        >
          <option value="">Select User</option>
          {assignedToOptions.map((userOption, idx) => {
            let userName = '';
            if (typeof userOption === 'string') userName = userOption;
            else if (userOption.User_Name) userName = userOption.User_Name;
            else if (userOption.UserName) userName = userOption.UserName;
            else if (userOption.Name) userName = userOption.Name;
            else userName = Object.values(userOption)[0];
            return <option key={idx} value={userName}>{userName}</option>;
          })}
        </select>
      </td>
      <td style={{ padding: '10px 8px', borderBottom: '1px solid #e0e0e0', textAlign: 'center' }}>
        <button
          onClick={() => handleAssign(row)}
          disabled={loading}
          style={{
            padding: '6px 16px',
            fontSize: '13px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '3px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={e => e.target.style.backgroundColor = '#1565c0'}
          onMouseOut={e => e.target.style.backgroundColor = '#1976d2'}
        >
          Assign
        </button>
      </td>
    </tr>
  ));

  return (
    <div style={{
      padding: '16px',
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundColor: '#fff',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
    }}>
      {/* Header */}
      <div style={{
        marginBottom: '14px',
        borderBottom: '1px solid #1976d2',
        paddingBottom: '8px'
      }}>
        <h2 style={{
          color: '#1976d2',
          fontSize: '16px',
          fontWeight: '600',
          margin: '0'
        }}>
          Duplicate FDR Issue Report
        </h2>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          backgroundColor: '#ffebee',
          color: '#c62828',
          padding: '10px 12px',
          borderRadius: '3px',
          marginBottom: '14px',
          border: '1px solid #ef9a9a',
          fontSize: '13px'
        }}>
          {error}
        </div>
      )}

      {/* Search Form */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        columnGap: '20px',
        rowGap: '12px',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>User</label>
        <input
          type="text"
          value={user}
          readOnly
          style={{
            padding: '8px 10px',
            fontSize: '13px',
            border: '1px solid #ccc',
            borderRadius: '3px',
            outline: 'none',
            backgroundColor: '#f5f5f5',
            cursor: 'not-allowed'
          }}
        />

        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>RefNo</label>
        <input
          type="text"
          value={refNo}
          onChange={(e) => setRefNo(e.target.value)}
          placeholder="Enter reference number"
          style={{
            padding: '8px 10px',
            fontSize: '13px',
            border: '1px solid #ccc',
            borderRadius: '3px',
            outline: 'none'
          }}
        />

        <span></span>
        <button
          onClick={handleSearch}
          disabled={loading}
          style={{
            fontSize: '13px',
            padding: '8px 24px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={e => e.target.style.backgroundColor = '#1565c0'}
          onMouseOut={e => e.target.style.backgroundColor = '#1976d2'}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Grid Report */}
      <div style={{ overflowX: 'auto', marginTop: '20px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f5f5f5' }}>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Cmp Code</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>RefNo</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Reg Date</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Screen</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>URL</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Description</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Tester</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Assignee</th>
              <th style={{ padding: '12px 8px', textAlign: 'left', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>AssignedTo</th>
              <th style={{ padding: '12px 8px', textAlign: 'center', borderBottom: '2px solid #e0e0e0', fontWeight: '600', color: '#555', fontSize: '13px', whiteSpace: 'nowrap' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '20px', fontSize: '13px' }}>
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: 'center', padding: '20px', fontSize: '13px', color: '#666' }}>
                  No records found.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => (
                <TableRow key={row.RefNo || index} row={row} index={index} />
              ))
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
          padding: '10px',
          backgroundColor: '#f5f5f5',
          borderRadius: '4px'
        }}>
          <div style={{ fontSize: '13px', color: '#666' }}>
            Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, rows.length)} of {rows.length} records
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              style={{
                fontSize: '13px',
                padding: '6px 16px',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '3px',
                opacity: currentPage === 1 ? 0.5 : 1,
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontWeight: '500',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={e => e.target.style.backgroundColor = '#1565c0'}
              onMouseOut={e => e.target.style.backgroundColor = '#1976d2'}
            >
              ← Previous
            </button>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              padding: '0 12px',
              fontSize: '13px',
              fontWeight: '600',
              color: '#1976d2'
            }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              style={{
                fontSize: '13px',
                padding: '6px 16px',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '3px',
                opacity: currentPage === totalPages ? 0.5 : 1,
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontWeight: '500',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={e => e.target.style.backgroundColor = '#1565c0'}
              onMouseOut={e => e.target.style.backgroundColor = '#1976d2'}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Close Button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
        <button
          onClick={handleClose}
          style={{
            fontSize: '13px',
            padding: '8px 32px',
            minWidth: '120px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={e => e.target.style.backgroundColor = '#1565c0'}
          onMouseOut={e => e.target.style.backgroundColor = '#1976d2'}
        >
          Close
        </button>
      </div>

      {/* Modal for Assignee's Demand */}
      {showDemandModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
          }}>
            <h3 style={{
              margin: '0 0 20px 0',
              fontSize: '18px',
              fontWeight: '600',
              color: '#333'
            }}>
              Assignee's Demand
            </h3>

            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '500',
                color: '#555'
              }}>
                Enter Demand:
              </label>
              <textarea
                value={demandText}
                onChange={(e) => setDemandText(e.target.value)}
                placeholder="Enter assignee's demand here..."
                rows={4}
                style={{
                  width: '100%',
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

            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={handleDemandSubmit}
                disabled={demandLoading}
                style={{
                  padding: '8px 24px',
                  fontSize: '14px',
                  backgroundColor: demandLoading ? '#ccc' : '#2e7d32',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: demandLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={e => !demandLoading && (e.target.style.backgroundColor = '#1b5e20')}
                onMouseOut={e => !demandLoading && (e.target.style.backgroundColor = '#2e7d32')}
              >
                {demandLoading ? 'Processing...' : 'Submit'}
              </button>
              <button
                onClick={() => {
                  setShowDemandModal(false);
                  setDemandText('');
                  setCurrentRow(null);
                }}
                disabled={demandLoading}
                style={{
                  padding: '8px 24px',
                  fontSize: '14px',
                  backgroundColor: '#d32f2f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: demandLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={e => !demandLoading && (e.target.style.backgroundColor = '#c62828')}
                onMouseOut={e => !demandLoading && (e.target.style.backgroundColor = '#d32f2f')}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportDupFDRIssue;

