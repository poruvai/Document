import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ReportManualInterestPostingDtls = () => {
  const navigate = useNavigate();

  // State management
  const [objectTypes, setObjectTypes] = useState([]);
  const [tables, setTables] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [tableSearchTerm, setTableSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50); // Show 50 rows per page

  // Modal state for update
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateFormData, setUpdateFormData] = useState({
    slno: '',
    columnName: '',
    description: ''
  });
  const [updateLoading, setUpdateLoading] = useState(false);

  // Debug: Log modal state changes
  useEffect(() => {
    console.log('Modal state changed:', showUpdateModal);
    console.log('Form data:', updateFormData);
  }, [showUpdateModal, updateFormData]);

  // Debounce search term for better performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch Object Types on mount
  useEffect(() => {
    fetchObjectTypes();
  }, []);

  const fetchObjectTypes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/dboject/types');
      const data = response.data;

      if (data.success) {
        setObjectTypes(data.data || []);
      } else {
        setError('Failed to load object types');
      }
    } catch (err) {
      console.error('Error fetching object types:', err);
      setError('Unable to load object types');
    } finally {
      setLoading(false);
    }
  };

  const fetchTables = async (slno) => {
    try {
      setLoading(true);
      setTables([]);
      setReportData([]);
      setSelectedTable(null);

      const response = await api.get(`/api/dboject/tables?slno=${slno}`);
      const data = response.data;

      if (data.success) {
        setTables(data.data || []);
      } else {
        setError('Failed to load tables');
      }
    } catch (err) {
      console.error('Error fetching tables:', err);
      setError('Unable to load tables');
    } finally {
      setLoading(false);
    }
  };

  const fetchObjectDetails = async (tableName) => {
    try {
      setLoading(true);
      setReportData([]);

      const response = await api.get(`/api/dboject/details?table=${encodeURIComponent(tableName)}`);
      const data = response.data;

      if (data.success) {
        setReportData(data.data || []);
      } else {
        setError('Failed to load object details');
      }
    } catch (err) {
      console.error('Error fetching object details:', err);
      setError('Unable to load object details');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeClick = useCallback((type) => {
    setSelectedType(type);
    fetchTables(type.Slno);
  }, []);

  const handleTableClick = useCallback((table) => {
    setSelectedTable(table);
    fetchObjectDetails(table.TableName);
  }, []);

  const handleClose = useCallback(() => {
    navigate('/dashboard');
  }, [navigate]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // Handle row click to open update modal
  const handleRowClick = useCallback((row) => {
    console.log('Slno clicked! Row data:', row);

    // Find the Slno value (case-insensitive)
    const slnoKey = Object.keys(row).find(key => key.toLowerCase() === 'slno');
    const columnNameKey = Object.keys(row).find(key => key.toLowerCase() === 'columnname');
    const descriptionKey = Object.keys(row).find(key => key.toLowerCase() === 'description');

    const formData = {
      slno: slnoKey ? row[slnoKey] : '',
      columnName: columnNameKey ? row[columnNameKey] : '',
      description: descriptionKey ? row[descriptionKey] : ''
    };

    console.log('Opening modal with data:', formData);

    setUpdateFormData(formData);
    setShowUpdateModal(true);

    console.log('Modal should be visible now');
  }, []);

  // Handle modal close
  const handleModalClose = useCallback(() => {
    setShowUpdateModal(false);
    setUpdateFormData({
      slno: '',
      columnName: '',
      description: ''
    });
  }, []);

  // Handle form input change
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setUpdateFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  // Handle update submit
  const handleUpdateSubmit = useCallback(async () => {
    try {
      setUpdateLoading(true);
      setError('');

      // Validate description is not empty
      if (!updateFormData.description || updateFormData.description.trim() === '') {
        setError('Description is required');
        setUpdateLoading(false);
        return;
      }

      console.log('Sending update request with:', {
        slno: updateFormData.slno,
        description: updateFormData.description
      });

      const response = await api.post('/api/objectupdate/update', {
        slno: updateFormData.slno,
        description: updateFormData.description
      });

      console.log('Response status:', response.status);
      const data = response.data;
      console.log('Response data:', data);

      if (data.success || response.status === 200) {
        // Success - refresh the data
        if (selectedTable) {
          await fetchObjectDetails(selectedTable.TableName);
        }
        handleModalClose();
        alert('Object updated successfully!');
      } else {
        const errorMsg = data.message || `Failed to update object (Status: ${response.status})`;
        console.error('Update failed:', errorMsg);
        setError(errorMsg);
      }
    } catch (err) {
      console.error('Error updating object:', err);
      setError(`Unable to update object: ${err.message}`);
    } finally {
      setUpdateLoading(false);
    }
  }, [updateFormData.slno, updateFormData.description, selectedTable, handleModalClose]);

  // Memoize filtered data to avoid recalculating on every render
  const filteredData = useMemo(() => {
    if (!debouncedSearchTerm) return reportData;

    const lowerSearchTerm = debouncedSearchTerm.toLowerCase();
    return reportData.filter((item) =>
      Object.values(item).some((val) =>
        String(val).toLowerCase().includes(lowerSearchTerm)
      )
    );
  }, [reportData, debouncedSearchTerm]);  // Memoize columns to avoid recalculating
  const columns = useMemo(() => {
    const cols = reportData.length > 0 ? Object.keys(reportData[0]) : [];
    console.log('Available columns:', cols);
    return cols;
  }, [reportData]);

  // Memoize filtered tables
  const filteredTables = useMemo(() => {
    if (!tableSearchTerm) return tables;

    const lowerSearchTerm = tableSearchTerm.toLowerCase();
    return tables.filter((table) =>
      table.TableName.toLowerCase().includes(lowerSearchTerm)
    );
  }, [tables, tableSearchTerm]);

  // Pagination logic
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredData.length / itemsPerPage);
  }, [filteredData.length, itemsPerPage]);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  // Reset to first page when table changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedTable]);

  // Define column widths
  const columnWidths = {
    'Slno': '6%',
    'ColumnName': '22%',
    'Data Type': '6%',
    'Max Length': '6%',
    'IsNull': '4%',
    'Default Value': '6%',
    'Description': '30%',
    'Value': '20%'
  };

  // Get width for a column (with fallback)
  const getColumnWidth = (columnName) => {
    // Check exact match first
    if (columnWidths[columnName]) {
      return columnWidths[columnName];
    }
    // Check case-insensitive match
    const lowerColName = columnName.toLowerCase();
    for (const [key, width] of Object.entries(columnWidths)) {
      if (key.toLowerCase() === lowerColName) {
        return width;
      }
    }
    // Default width for unknown columns
    return 'auto';
  };

  // Check if column should wrap text
  const shouldWrapText = (columnName) => {
    const wrapColumns = ['Description', 'Value', 'DefaultValue'];
    const lowerColName = columnName.toLowerCase();
    return wrapColumns.some(col => col.toLowerCase() === lowerColName);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f5f5f5', overflow: 'hidden' }}>
      {/* Header - 5% height */}
      <div style={{
        width: '100%',
        height: '5%',
        backgroundColor: '#1976d2',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        position: 'relative'
      }}>
        <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
          📊 Database Object Report
        </h2>
        <button
          onClick={handleClose}
          style={{
            padding: '8px 20px',
            fontSize: '13px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: '1px solid white',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'normal',
            transition: 'all 0.3s',
            position: 'absolute',
            right: '20px'
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#1565c0';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = '#1976d2';
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          backgroundColor: '#ffebee',
          color: '#c62828',
          padding: '10px 20px',
          margin: '10px',
          borderRadius: '4px',
          border: '1px solid #ef9a9a'
        }}>
          {error}
        </div>
      )}

      {/* Main Content Area - 95% height */}
      <div style={{ width: '100%', height: '95%', display: 'flex', padding: '10px', gap: '10px' }}>

        {/* Left Sidebar - 20% width */}
        <div style={{ width: '20%', height: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>

          {/* ListBox 1 - Object Types - 20% height */}
          <div style={{
            height: '20%',
            backgroundColor: 'white',
            borderRadius: '6px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '12px',
              backgroundColor: '#1976d2',
              color: 'white',
              fontWeight: '600',
              fontSize: '13px'
            }}>
              📁 Object Types
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
              {loading && objectTypes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>Loading...</div>
              ) : objectTypes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>No types found</div>
              ) : (
                objectTypes.map((type) => (
                  <div
                    key={type.Slno}
                    onClick={() => handleTypeClick(type)}
                    style={{
                      padding: '8px',
                      marginBottom: '4px',
                      backgroundColor: selectedType?.Slno === type.Slno ? '#e3f2fd' : '#f9f9f9',
                      border: selectedType?.Slno === type.Slno ? '2px solid #1976d2' : '1px solid #e0e0e0',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      transition: 'all 0.2s',
                      fontWeight: selectedType?.Slno === type.Slno ? '600' : 'normal'
                    }}
                    onMouseOver={(e) => {
                      if (selectedType?.Slno !== type.Slno) {
                        e.target.style.backgroundColor = '#f0f0f0';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selectedType?.Slno !== type.Slno) {
                        e.target.style.backgroundColor = '#f9f9f9';
                      }
                    }}
                  >
                    {type.ObjectTpe}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ListBox 2 - Tables - 75% height */}
          <div style={{
            height: '75%',
            backgroundColor: 'white',
            borderRadius: '6px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              padding: '12px',
              backgroundColor: '#1976d2',
              color: 'white',
              fontWeight: '600',
              fontSize: '13px'
            }}>
              📋 Tables
            </div>

            {/* Search box for tables */}
            {selectedType && tables.length > 0 && (
              <div style={{ padding: '8px' }}>
                <input
                  type="text"
                  placeholder="🔍 Search tables..."
                  value={tableSearchTerm}
                  onChange={(e) => setTableSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    fontSize: '12px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '4px',
                    outline: 'none',
                    transition: 'border 0.3s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>
            )}

            <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
              {!selectedType ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>
                  Select an object type
                </div>
              ) : loading && tables.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>Loading...</div>
              ) : tables.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>No tables found</div>
              ) : filteredTables.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', color: '#666', fontSize: '12px' }}>No matching tables found</div>
              ) : (
                filteredTables.map((table, index) => (
                  <div
                    key={index}
                    onClick={() => handleTableClick(table)}
                    style={{
                      padding: '8px',
                      marginBottom: '4px',
                      backgroundColor: selectedTable?.TableName === table.TableName ? '#e8f5e9' : '#f9f9f9',
                      border: selectedTable?.TableName === table.TableName ? '2px solid #4caf50' : '1px solid #e0e0e0',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      transition: 'all 0.2s',
                      fontWeight: selectedTable?.TableName === table.TableName ? '600' : 'normal'
                    }}
                    onMouseOver={(e) => {
                      if (selectedTable?.TableName !== table.TableName) {
                        e.target.style.backgroundColor = '#f0f0f0';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (selectedTable?.TableName !== table.TableName) {
                        e.target.style.backgroundColor = '#f9f9f9';
                      }
                    }}
                  >
                    {table.TableName}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Side - Report Area - 80% width */}
        <div style={{
          width: '80%',
          maxWidth: '80%',
          height: '100%',
          backgroundColor: 'white',
          borderRadius: '6px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>

          {/* Report Header with Search and Print */}
          <div style={{
            padding: '12px 16px',
            borderBottom: '2px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#fafafa'
          }}>
            <div style={{ flex: 1, marginRight: '20px' }}>
              <input
                type="text"
                placeholder="🔍 Search in report..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '4px',
                  outline: 'none',
                  transition: 'border 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>
            <button
              onClick={handlePrint}
              style={{
                padding: '8px 20px',
                fontSize: '13px',
                backgroundColor: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'normal',
                transition: 'all 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#1565c0'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#1976d2'}
            >
              🖨️ Print
            </button>
          </div>

          {/* Report Content */}
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '15px' }}>
            {!selectedTable ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#999'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '15px' }}>📊</div>
                <h3 style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px', fontWeight: 'normal' }}>No Table Selected</h3>
                <p style={{ margin: 0, fontSize: '12px' }}>Select a table from the left sidebar to view details</p>
              </div>
            ) : loading ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                fontSize: '13px',
                color: '#666'
              }}>
                Loading report data...
              </div>
            ) : filteredData.length === 0 ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: '#999'
              }}>
                <div style={{ fontSize: '40px', marginBottom: '15px' }}>📭</div>
                <h3 style={{ margin: '0 0 8px 0', color: '#666', fontSize: '14px', fontWeight: 'normal' }}>No Data Found</h3>
                <p style={{ margin: 0, fontSize: '12px' }}>No records available for this table</p>
              </div>
            ) : (
              <div style={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
                <table style={{
                  width: '100%',
                  maxWidth: '100%',
                  borderCollapse: 'collapse',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  tableLayout: 'fixed'
                }}>
                  <thead>
                    <tr style={{ backgroundColor: '#1976d2', color: 'white' }}>
                      {columns.map((col, index) => (
                        <th key={index} style={{
                          padding: '10px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: '600',
                          borderBottom: '2px solid #1565c0',
                          backgroundColor: '#1976d2',
                          position: 'sticky',
                          top: 0,
                          width: getColumnWidth(col),
                          maxWidth: getColumnWidth(col),
                          wordWrap: 'break-word',
                          wordBreak: 'break-word'
                        }}>
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedData.map((row, rowIndex) => (
                      <tr key={rowIndex} style={{
                        backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#f9f9f9',
                        transition: 'background-color 0.2s'
                      }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e3f2fd'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = rowIndex % 2 === 0 ? '#ffffff' : '#f9f9f9'}
                      >
                        {columns.map((col, colIndex) => {
                          const isSlnoColumn = col.toLowerCase() === 'slno';
                          return (
                            <td
                              key={colIndex}
                              onClick={isSlnoColumn ? () => {
                                console.log('Cell clicked! Column:', col, 'Row:', row);
                                handleRowClick(row);
                              } : undefined}
                              style={{
                                padding: '8px 10px',
                                fontSize: '11px',
                                borderBottom: '1px solid #e0e0e0',
                                color: isSlnoColumn ? '#1976d2' : '#333',
                                fontWeight: isSlnoColumn ? '600' : 'normal',
                                width: getColumnWidth(col),
                                maxWidth: getColumnWidth(col),
                                wordWrap: 'break-word',
                                wordBreak: 'break-word',
                                whiteSpace: shouldWrapText(col) ? 'normal' : 'nowrap',
                                overflow: shouldWrapText(col) ? 'visible' : 'hidden',
                                textOverflow: shouldWrapText(col) ? 'clip' : 'ellipsis',
                                cursor: isSlnoColumn ? 'pointer' : 'default',
                                textDecoration: isSlnoColumn ? 'underline' : 'none'
                              }}
                              onMouseOver={(e) => {
                                if (isSlnoColumn) {
                                  e.currentTarget.style.color = '#1565c0';
                                }
                              }}
                              onMouseOut={(e) => {
                                if (isSlnoColumn) {
                                  e.currentTarget.style.color = '#1976d2';
                                }
                              }}
                            >
                              {row[col] !== null && row[col] !== undefined ? String(row[col]) : '-'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Report Footer */}
          {filteredData.length > 0 && (
            <div style={{
              padding: '10px 16px',
              borderTop: '2px solid #e0e0e0',
              backgroundColor: '#fafafa',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontSize: '12px', color: '#666', fontWeight: 'normal' }}>
                Total Records: {filteredData.length} | Showing: {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredData.length)} | Table: {selectedTable?.TableName}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: '5px 12px',
                      fontSize: '11px',
                      backgroundColor: currentPage === 1 ? '#e0e0e0' : '#1976d2',
                      color: currentPage === 1 ? '#999' : 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      fontWeight: 'normal'
                    }}
                  >
                    ← Previous
                  </button>

                  <span style={{ fontSize: '12px', color: '#666', padding: '0 10px' }}>
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: '5px 12px',
                      fontSize: '11px',
                      backgroundColor: currentPage === totalPages ? '#e0e0e0' : '#1976d2',
                      color: currentPage === totalPages ? '#999' : 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      fontWeight: 'normal'
                    }}
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Update Modal */}
      {showUpdateModal && (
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
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px',
              borderBottom: '2px solid #1976d2',
              paddingBottom: '12px'
            }}>
              <h3 style={{
                margin: 0,
                color: '#1976d2',
                fontSize: '18px',
                fontWeight: '600'
              }}>
                📝 Update Object Details
              </h3>
              <button
                onClick={handleModalClose}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#666',
                  padding: '0',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  transition: 'background-color 0.3s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                ✕
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div style={{
                backgroundColor: '#ffebee',
                color: '#c62828',
                padding: '10px',
                marginBottom: '15px',
                borderRadius: '4px',
                border: '1px solid #ef9a9a',
                fontSize: '13px'
              }}>
                {error}
              </div>
            )}

            {/* Form Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Slno Field - Read Only */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#333'
                }}>
                  Slno
                </label>
                <input
                  type="text"
                  name="slno"
                  value={updateFormData.slno}
                  readOnly
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '13px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '4px',
                    backgroundColor: '#f5f5f5',
                    color: '#666',
                    cursor: 'not-allowed',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* ColumnName Field - Read Only for display */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#333'
                }}>
                  Column Name
                </label>
                <input
                  type="text"
                  name="columnName"
                  value={updateFormData.columnName}
                  readOnly
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '13px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '4px',
                    backgroundColor: '#f5f5f5',
                    color: '#666',
                    cursor: 'not-allowed',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Description Field - Editable Textbox */}
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#333'
                }}>
                  Description <span style={{ color: '#f44336' }}>*</span>
                </label>
                <textarea
                  name="description"
                  value={updateFormData.description}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Enter description here..."
                  style={{
                    width: '100%',
                    padding: '10px',
                    fontSize: '13px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '4px',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#1976d2'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>
            </div>

            {/* Modal Footer - Action Buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '24px',
              paddingTop: '16px',
              borderTop: '1px solid #e0e0e0'
            }}>
              <button
                onClick={handleModalClose}
                disabled={updateLoading}
                style={{
                  padding: '10px 20px',
                  fontSize: '13px',
                  backgroundColor: '#f5f5f5',
                  color: '#333',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  cursor: updateLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.3s',
                  opacity: updateLoading ? 0.6 : 1
                }}
                onMouseOver={(e) => {
                  if (!updateLoading) {
                    e.target.style.backgroundColor = '#e0e0e0';
                  }
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = '#f5f5f5';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateSubmit}
                disabled={updateLoading}
                style={{
                  padding: '10px 20px',
                  fontSize: '13px',
                  backgroundColor: updateLoading ? '#90caf9' : '#1976d2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: updateLoading ? 'not-allowed' : 'pointer',
                  fontWeight: '500',
                  transition: 'all 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                onMouseOver={(e) => {
                  if (!updateLoading) {
                    e.target.style.backgroundColor = '#1565c0';
                  }
                }}
                onMouseOut={(e) => {
                  if (!updateLoading) {
                    e.target.style.backgroundColor = '#1976d2';
                  }
                }}
              >
                {updateLoading ? '⏳ Updating...' : '✓ Update'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .report-area, .report-area * {
            visibility: visible;
          }
          .report-area {
            position: absolute;
            left: 0;
            top: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ReportManualInterestPostingDtls;
