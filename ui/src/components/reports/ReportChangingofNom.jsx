import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReportUserOperatorChang.css';
import './Button3D.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function ReportChangingofNom() {
  const navigate = useNavigate();

  // Form state
  const [mnuOrder, setMnuOrder] = useState('');
  const [mnuURL, setMnuURL] = useState('');
  const [mnuFormID, setMnuFormID] = useState('');

  // List state
  const [menuList, setMenuList] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('unknown'); // 'connected', 'disconnected', 'unknown'

  // Simple fetch function
  const simpleFetch = async (url, options = {}) => {
    console.log('Making API call to:', url);
    console.log('With options:', options);

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error:', errorData);
        throw new Error(errorData?.message || `Request failed with status ${response.status}`);
      }

      return response;
    } catch (error) {
      console.error('Fetch error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error(`Unable to connect to server at ${API_BASE}. Please check if the backend server is running.`);
      }
      throw error;
    }
  };

  // Test connection function
  const testConnection = async () => {
    try {
      console.log('Testing backend connectivity...');
      setConnectionStatus('unknown');

      const response = await fetch(`${API_BASE}/api/branches`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        console.log('Backend connection successful');
        setConnectionStatus('connected');
        return true;
      } else {
        console.error('Backend connection failed:', response.status, response.statusText);
        setConnectionStatus('disconnected');
        return false;
      }
    } catch (error) {
      console.error('Backend connectivity test failed:', error);
      setConnectionStatus('disconnected');
      return false;
    }
  };

  // Fetch menu list function
  const fetchMenuList = async () => {
    try {
      setError('');

      // Test connection first
      const isConnected = await testConnection();
      if (!isConnected) {
        setError(`Unable to connect to backend server at ${API_BASE}. Please ensure the server is running.`);
        return;
      }

      console.log('Fetching menu list...');
      const response = await simpleFetch(`${API_BASE}/api/menu-list`);
      const data = await response.json();
      console.log('Menu list response:', data);
      setMenuList(data.rows || []);
      console.log('Menu list set:', data.rows?.length || 0, 'items');
    } catch (err) {
      console.error('Error fetching menu list:', err);
      setError('Failed to load menu list: ' + err.message);
    }
  };

  // Fetch menu list on component mount
  useEffect(() => {
    const loadMenuList = async () => {
      try {
        setError('');
        const response = await simpleFetch(`${API_BASE}/api/menu-list`);
        const data = await response.json();
        setMenuList(data.rows || []);
      } catch (err) {
        console.error('Error fetching menu list:', err);
        setError('Failed to load menu list');
      }
    };
    loadMenuList();
  }, []);

  // Handle Save
  const handleSave = async () => {
    setError('');
    setSuccess('');

    // Validation
    if (!mnuOrder || !mnuURL || !mnuFormID) {
      setError('All fields are required');
      return;
    }

    if (isNaN(mnuOrder) || parseInt(mnuOrder) <= 0) {
      setError('Menu Order must be a positive number');
      return;
    }

    setLoading(true);

    try {
      const response = await simpleFetch(`${API_BASE}/api/menu-save`, {
        method: 'POST',
        body: JSON.stringify({
          mnuOrder: parseInt(mnuOrder),
          mnuURL: mnuURL.trim(),
          mnuFormID: mnuFormID.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Menu saved successfully!');
        // Clear form
        setMnuOrder('');
        setMnuURL('');
        setMnuFormID('');
        // Refresh list
        await fetchMenuList();
      }
    } catch (err) {
      console.error('Error saving menu:', err);
      setError(err.message || 'Failed to save menu');
    } finally {
      setLoading(false);
    }
  };

  // Handle Close
  const handleClose = () => {
    navigate('/dashboard');
  };

  // Filter menu list based on search text
  const filteredMenuList = menuList.filter(item => {
    if (!searchText.trim()) return true;
    const search = searchText.toLowerCase();
    return (
      (item.Mnu_URL && item.Mnu_URL.toLowerCase().includes(search)) ||
      (item.Mnu_FormID && item.Mnu_FormID.toLowerCase().includes(search))
    );
  });

  return (
    <div className="report-user-operator-container">
      <div className="report-user-operator-form">
        <div style={{
          fontSize: '1.2rem',
          color: '#6d4c41',
          fontWeight: 'bold',
          padding: '1rem',
          background: '#efebe9',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <span>Menu Master</span>
          <span style={{
            fontSize: '0.8rem',
            color: connectionStatus === 'connected' ? '#4caf50' : connectionStatus === 'disconnected' ? '#f44336' : '#ff9800'
          }}>
            ● {connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'disconnected' ? 'Disconnected' : 'Checking...'}
          </span>
        </div>        <div style={{ display: 'flex', gap: '2rem' }}>
          {/* Left side - Form */}
          <div style={{ flex: '1' }}>
            <div className="report-user-operator-grid">
              {/* Menu Order */}
              <div>
                <label className="report-user-operator-label">Menu Order</label>
                <input
                  type="number"
                  className="report-user-operator-input"
                  value={mnuOrder}
                  onChange={(e) => setMnuOrder(e.target.value)}
                  placeholder="Enter menu order..."
                  min="1"
                />
              </div>

              {/* Menu URL */}
              <div style={{ gridColumn: 'span 2' }}>
                <label className="report-user-operator-label">Menu URL</label>
                <input
                  type="text"
                  className="report-user-operator-input"
                  value={mnuURL}
                  onChange={(e) => setMnuURL(e.target.value)}
                  placeholder="Enter menu URL..."
                  maxLength="150"
                  style={{ width: '100%' }}
                />
              </div>

              {/* Menu Form ID */}
              <div>
                <label className="report-user-operator-label">Menu Form ID</label>
                <input
                  type="text"
                  className="report-user-operator-input"
                  value={mnuFormID}
                  onChange={(e) => setMnuFormID(e.target.value)}
                  placeholder="Enter form ID..."
                  maxLength="15"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="btn-3d-container" style={{ marginTop: '2rem' }}>
              <button
                className="btn-3d"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                className="btn-3d"
                onClick={handleClose}
              >
                Close
              </button>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div style={{
                color: '#d32f2f',
                backgroundColor: '#ffebee',
                padding: '12px',
                borderRadius: '4px',
                margin: '1rem 0',
                border: '1px solid #ffcdd2',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{error}</span>
                {(error.includes('Unable to connect') || error.includes('server')) && (
                  <button
                    onClick={() => {
                      setError('');
                      testConnection();
                    }}
                    style={{
                      background: '#1976d2',
                      color: 'white',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Test Connection
                  </button>
                )}
              </div>
            )}

            {success && (
              <div style={{
                color: '#2e7d32',
                backgroundColor: '#e8f5e8',
                padding: '12px',
                borderRadius: '4px',
                margin: '1rem 0',
                border: '1px solid #c8e6c9'
              }}>
                {success}
              </div>
            )}
          </div>

          {/* Right side - List Box */}
          <div style={{ flex: '1' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="report-user-operator-label">Search Menu Items</label>
              <input
                type="text"
                className="report-user-operator-input"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by URL or Form ID..."
              />
            </div>

            <div style={{
              border: '1px solid #ddd',
              borderRadius: '4px',
              height: '400px',
              overflowY: 'auto',
              backgroundColor: '#fafafa'
            }}>
              <div style={{
                background: '#f5f5f5',
                padding: '0.5rem',
                borderBottom: '1px solid #ddd',
                fontWeight: 'bold',
                display: 'grid',
                gridTemplateColumns: '2fr 1fr',
                gap: '0.5rem'
              }}>
                <span>Menu URL</span>
                <span>Form ID</span>
              </div>

              {filteredMenuList.length === 0 ? (
                <div style={{
                  padding: '2rem',
                  textAlign: 'center',
                  color: '#666'
                }}>
                  {searchText ? 'No matching items found' : 'No menu items available'}
                </div>
              ) : (
                filteredMenuList.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '2fr 1fr',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      borderBottom: '1px solid #eee',
                      backgroundColor: index % 2 === 0 ? '#ffffff' : '#f9f9f9',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#e3f2fd';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = index % 2 === 0 ? '#ffffff' : '#f9f9f9';
                    }}
                  >
                    <span style={{ wordBreak: 'break-word' }}>{item.Mnu_URL || ''}</span>
                    <span style={{ wordBreak: 'break-word' }}>{item.Mnu_FormID || ''}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportChangingofNom;
