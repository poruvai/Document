import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import './ReportUserOperatorChang.css';
import './Button3D.css';

function ReportSBStatusChang() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [keyword, setKeyword] = useState('');
  const [documentDetails, setDocumentDetails] = useState('');
  const [existingKeywords, setExistingKeywords] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const username = user?.username || user?.Name || '';
  const [allKeywords, setAllKeywords] = useState([]);

  // Fetch all keywords once on mount
  useEffect(() => {
    const fetchAllKeywords = async () => {
      try {
        const response = await api.get(
          '/api/documents/keywords?type=1'
        );
        const result = response.data;

        if (result.success && result.data) {
          setAllKeywords(result.data);
          console.log('All keywords fetched:', result.data.length);
        }
      } catch (error) {
        console.error('Error fetching keywords:', error);
      }
    };
    fetchAllKeywords();
  }, []);

  // Filter keywords client-side as user types
  useEffect(() => {
    if (keyword.trim().length > 0) {
      const filtered = allKeywords.filter((item) => {
        const keywordValue = item.Keyword || item.keyword || '';
        return keywordValue.toLowerCase().includes(keyword.toLowerCase());
      });
      setExistingKeywords(filtered);
      setShowDropdown(filtered.length > 0);
    } else {
      setExistingKeywords([]);
      setShowDropdown(false);
    }
  }, [keyword, allKeywords]);

  const handleKeywordChange = (e) => {
    setKeyword(e.target.value);
  };

  const handleKeywordSelect = (selectedKeyword) => {
    setKeyword(selectedKeyword);
    setShowDropdown(false);
  };

  const handleKeywordKeyDown = async (e) => {
    if (e.key === 'Tab' || e.key === 'Enter') {
      e.preventDefault();

      if (!keyword.trim()) {
        return;
      }

      // Fetch document details for the keyword (type 2 with keyword parameter)
      try {
        const response = await api.get(
          `/api/documents/keywords?type=2&keyword=${encodeURIComponent(keyword.trim())}`
        );
        const result = response.data;

        console.log('Keyword_sp type 2 result:', result);

        if (result.success && result.data && result.data.length > 0) {
          // Take the first result (or the matching one)
          const match = result.data[0];

          const details =
            match.Details ||
            match.DocumentDetails ||
            match.document_details ||
            match.documentdetails ||
            match.Document_Details ||
            '';
          setDocumentDetails(details);
          console.log('Auto-filled document details:', details);
        } else {
          console.log('No document details found for keyword:', keyword);
        }
      } catch (error) {
        console.error('Error fetching document details:', error);
      }
    }
  };

  const handleSave = async () => {
    if (!keyword.trim()) {
      setMessage({ type: 'error', text: 'Keyword is required.' });
      return;
    }

    if (!documentDetails.trim()) {
      setMessage({ type: 'error', text: 'Document details are required.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await api.post('/api/documents/insert', {
        keyword: keyword.trim(),
        documentDetails: documentDetails.trim(),
        user: username,
      });

      const result = response.data;

      console.log('API Response:', result);

      if (result.success) {
        setMessage({ type: 'success', text: 'Successfully saved' });
        // Clear form after successful save
        setKeyword('');
        setDocumentDetails('');
      } else {
        setMessage({
          type: 'error',
          text: result.message || 'Failed to save document.',
        });
      }
    } catch (error) {
      console.error('Error saving document:', error);
      setMessage({
        type: 'error',
        text: `Error saving document: ${error.message || 'Please try again.'}`
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    navigate('/dashboard');
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f5f5f5',
      }}
    >
      {/* Header Section */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '2px solid #e0e0e0',
        }}
      >
        {/* Title Header */}
        <div
          style={{
            backgroundColor: '#1976d2',
            color: 'white',
            padding: '12px 20px',
            borderBottom: '3px solid #1565c0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2
            style={{
              margin: '0',
              fontSize: '18px',
              fontWeight: '600',
              letterSpacing: '0.5px',
            }}
          >
            Document Register
          </h2>
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '500',
            }}
          >
            User: {username}
          </div>
        </div>

        {/* Form Section */}
        <div style={{ padding: '30px' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '25px',
              maxWidth: '1200px',
            }}
          >
            {/* Keyword Input */}
            <div style={{ position: 'relative' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#333',
                  fontSize: '14px',
                }}
              >
                Keyword <span style={{ color: '#f44336' }}>*</span>
              </label>
              <input
                type="text"
                value={keyword}
                onChange={handleKeywordChange}
                onKeyDown={handleKeywordKeyDown}
                placeholder="Type keyword (press Tab to auto-fill details)..."
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '2px solid #ccc',
                  borderRadius: '6px',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.3s ease',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#1976d2')}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ccc';
                  setTimeout(() => setShowDropdown(false), 200);
                }}
              />

              {/* Keyword Dropdown */}
              {showDropdown && existingKeywords.length > 0 && (
                <div
                  style={{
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
                    marginTop: '2px',
                  }}
                >
                  {existingKeywords.map((item, index) => (
                    <div
                      key={index}
                      onMouseDown={() =>
                        handleKeywordSelect(item.Keyword || item.keyword || '')
                      }
                      style={{
                        padding: '10px 15px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        borderBottom: '1px solid #f0f0f0',
                        transition: 'background-color 0.2s',
                      }}
                      onMouseOver={(e) =>
                        (e.target.style.backgroundColor = '#f5f5f5')
                      }
                      onMouseOut={(e) =>
                        (e.target.style.backgroundColor = '#ffffff')
                      }
                    >
                      {item.Keyword || item.keyword || ''}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Document Details Textarea */}
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontWeight: '600',
                  color: '#333',
                  fontSize: '14px',
                }}
              >
                Document Details <span style={{ color: '#f44336' }}>*</span>
              </label>
              <textarea
                value={documentDetails}
                onChange={(e) => setDocumentDetails(e.target.value)}
                placeholder="Enter document details..."
                rows={10}
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  border: '2px solid #ccc',
                  borderRadius: '6px',
                  fontSize: '14px',
                  backgroundColor: '#ffffff',
                  outline: 'none',
                  transition: 'border-color 0.3s ease',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#1976d2')}
                onBlur={(e) => (e.target.style.borderColor = '#ccc')}
              />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                onClick={handleSave}
                disabled={loading}
                className="button-3d"
                style={{
                  padding: '12px 40px',
                  backgroundColor: loading ? '#ccc' : '#2e7d32',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '15px',
                  boxShadow: '0 3px 6px rgba(0,0,0,0.16)',
                  transition: 'all 0.3s ease',
                }}
              >
                {loading ? 'Saving...' : 'Save'}
              </button>

              <button
                onClick={handleClose}
                className="button-3d"
                style={{
                  padding: '12px 40px',
                  backgroundColor: '#d32f2f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '15px',
                  boxShadow: '0 3px 6px rgba(0,0,0,0.16)',
                  transition: 'all 0.3s ease',
                }}
              >
                Close
              </button>
            </div>
          </div>

          {/* Message Display */}
          {message.text && (
            <div
              style={{
                marginTop: '20px',
                padding: '12px 20px',
                backgroundColor:
                  message.type === 'error'
                    ? '#ffebee'
                    : message.type === 'success'
                      ? '#e8f5e9'
                      : '#e3f2fd',
                color:
                  message.type === 'error'
                    ? '#c62828'
                    : message.type === 'success'
                      ? '#2e7d32'
                      : '#1565c0',
                fontSize: '14px',
                fontWeight: '500',
                borderRadius: '6px',
                maxWidth: '1200px',
              }}
            >
              {message.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ReportSBStatusChang;
