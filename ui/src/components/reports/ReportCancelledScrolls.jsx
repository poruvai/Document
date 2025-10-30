import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import api from '../../services/api';
import './ReportUserOperatorChang.css';
import './Button3D.css';

function ReportCancelledScrolls() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();

  // Form state
  const [branches, setBranches] = useState([]);
  const [branchName, setBranchName] = useState('');
  const [refNo, setRefNo] = useState('');
  const [regDate, setRegDate] = useState('');
  const [screen, setScreen] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [user, setUser] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Auto-fill username from authenticated user and set today's date
  useEffect(() => {
    if (authUser && authUser.username) {
      setUser(authUser.username);
    }
    // Set today's date
    const today = new Date().toISOString().split('T')[0];
    setRegDate(today);
  }, [authUser]);

  // Fetch branches on component mount
  useEffect(() => {
    async function fetchBranches() {
      try {
        setError('');
        const res = await api.get('/api/requirements/branches');
        const data = res.data;
        // New API returns: { success: true, status: 200, message: "...", data: { branches: [...] } }
        const list = Array.isArray(data.data?.branches) ? data.data.branches : [];
        // Convert string array to objects with BranchName property if needed
        const branchObjects = list.map(branch =>
          typeof branch === 'string' ? { BranchName: branch } : branch
        );
        setBranches(branchObjects);
      } catch (err) {
        console.error(err);
        setError('Unable to load branches. Please try again.');
      }
    }
    fetchBranches();
  }, []);

  // Fetch max number when branch is selected
  useEffect(() => {
    async function fetchMaxNumber() {
      if (!branchName) {
        // If no branch selected, clear refNo
        setRefNo('');
        return;
      }

      try {
        console.log('Fetching max number for branch:', branchName);
        const res = await api.get(`/api/requirements/maxnumber?branchName=${encodeURIComponent(branchName)}`);

        const data = res.data;
        console.log('Max number API response:', data);

        // Get the value from stored procedure result
        if (data.data) {
          // Get first value from the returned object (whatever column the SP returns)
          const firstValue = Object.values(data.data)[0];
          console.log('Setting refNo to:', firstValue);
          setRefNo(firstValue ? firstValue.toString() : '');
        }
      } catch (err) {
        console.error('Error fetching max number:', err);
        // Don't show error to user for max number fetch
      }
    }

    fetchMaxNumber();
  }, [branchName]);

  // Handle screenshot file selection
  const handleScreenshotChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file.');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB.');
        return;
      }

      setScreenshot(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError('');
    }
  };

  // Clear screenshot
  const handleClearScreenshot = () => {
    setScreenshot(null);
    setScreenshotPreview('');
    // Reset file input
    const fileInput = document.getElementById('screenshot-input');
    if (fileInput) fileInput.value = '';
  };

  // Handle Save button
  const handleSave = async () => {
    setError('');
    setSuccess('');

    // Validate required fields
    if (!branchName) {
      setError('Please select a Branch Name.');
      return;
    }
    if (!refNo.trim()) {
      setError('Please enter a Reference Number.');
      return;
    }
    if (!regDate) {
      setError('Please select a Registration Date.');
      return;
    }
    if (!screen.trim()) {
      setError('Please enter a Screen name.');
      return;
    }
    if (!url.trim()) {
      setError('Please enter a URL.');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a Description.');
      return;
    }
    if (!user.trim()) {
      setError('Please enter a User name.');
      return;
    }

    setLoading(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('branchName', branchName);
      formData.append('refNo', refNo);
      formData.append('regDate', regDate);
      formData.append('screen', screen);
      formData.append('url', url);
      formData.append('description', description);
      formData.append('user', user);

      if (screenshot) {
        formData.append('screenshot', screenshot);
      }

      const res = await api.post('/api/requirements', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = res.data;
      // New API returns: { success: true, status: 200, message: "...", data: {...} }
      setSuccess(data.message || 'Requirement saved successfully!');

      // Clear form after successful save
      setTimeout(() => {
        handleClearForm();
      }, 2000);

    } catch (err) {
      console.error('Save error:', err);
      setError(err.message || 'Failed to save requirement. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Clear form
  const handleClearForm = () => {
    setBranchName('');
    setRefNo('');
    const today = new Date().toISOString().split('T')[0];
    setRegDate(today);
    setScreen('');
    setUrl('');
    setDescription('');
    if (authUser && authUser.username) {
      setUser(authUser.username);
    } else {
      setUser('');
    }
    handleClearScreenshot();
    setError('');
    setSuccess('');
  };

  // Handle Close button - navigate to Dashboard
  const handleClose = () => {
    navigate('/dashboard');
  };

  return (
    <div style={{
      padding: '16px',
      maxWidth: '1000px',
      margin: '0 auto',
      backgroundColor: '#ffffff',
      borderRadius: '6px',
      boxShadow: '0 1px 6px rgba(0, 0, 0, 0.08)'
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
          Requirement Register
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

      {/* Success Message */}
      {success && (
        <div style={{
          backgroundColor: '#e8f5e9',
          color: '#2e7d32',
          padding: '10px 12px',
          borderRadius: '3px',
          marginBottom: '14px',
          border: '1px solid #81c784',
          fontSize: '13px'
        }}>
          {success}
        </div>
      )}

      {/* Form - two column responsive grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        columnGap: '20px',
        rowGap: '12px',
        alignItems: 'center'
      }}>

        {/* Branch Name */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          Branch Name <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <select
          value={branchName}
          onChange={(e) => setBranchName(e.target.value)}
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', backgroundColor: '#fff', cursor: 'pointer', outline: 'none' }}
        >
          <option value="">-- Select Branch --</option>
          {branches.map((branch, idx) => (
            <option key={idx} value={branch.BranchName}>
              {branch.BranchName}
            </option>
          ))}
        </select>

        {/* Reference Number */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          Reference Number <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <input
          type="text"
          value={refNo}
          onChange={(e) => setRefNo(e.target.value)}
          placeholder="Auto-filled from selected branch"
          readOnly
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', outline: 'none', backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
        />

        {/* Registration Date */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          Registration Date <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <input
          type="date"
          value={regDate}
          onChange={(e) => setRegDate(e.target.value)}
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', outline: 'none' }}
        />

        {/* Screen */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          Screen <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <input
          type="text"
          value={screen}
          onChange={(e) => setScreen(e.target.value)}
          placeholder="Enter screen name"
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', outline: 'none' }}
        />

        {/* URL */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          URL <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Enter URL"
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', outline: 'none' }}
        />

        {/* Description (spans both columns) */}
        <label style={{ gridColumn: '1 / 2', fontWeight: '600', color: '#333', fontSize: '13px', alignSelf: 'start' }}>
          Description <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter detailed description"
          rows={5}
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', outline: 'none', resize: 'vertical', fontFamily: 'inherit', gridColumn: '2 / 3' }}
        />

        {/* User (Tester) */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          User (Tester) <span style={{ color: '#d32f2f' }}>*</span>
        </label>
        <input
          type="text"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          placeholder="Enter user name"
          style={{ padding: '8px 10px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', outline: 'none', backgroundColor: '#f5f5f5' }}
          readOnly
        />

        {/* Screenshot label and input (input spans) */}
        <label style={{ fontWeight: '600', color: '#333', fontSize: '13px' }}>
          Screenshot
        </label>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="file"
            id="screenshot-input"
            accept="image/*"
            onChange={handleScreenshotChange}
            style={{ padding: '7px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '3px', flex: '1' }}
          />
          {screenshot && (
            <button
              onClick={handleClearScreenshot}
              style={{ padding: '7px 14px', backgroundColor: '#f44336', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontSize: '12px' }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Screenshot Preview (spans both) */}
        <div style={{ gridColumn: '1 / 3' }}>
          {screenshotPreview && (
            <div style={{ marginTop: '10px', border: '1px solid #ccc', borderRadius: '3px', padding: '10px', backgroundColor: '#f9f9f9' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#666' }}>Preview:</p>
              <img src={screenshotPreview} alt="Screenshot preview" style={{ maxWidth: '100%', maxHeight: '220px', objectFit: 'contain', borderRadius: '3px' }} />
            </div>
          )}
        </div>

        {/* Buttons - full width at end (spans both columns) */}
        <div style={{ gridColumn: '1 / 3', display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
          <button onClick={handleSave} disabled={loading} className="btn-3d" style={{ fontSize: '13px', padding: '8px 32px', minWidth: '120px' }}>{loading ? 'Saving...' : 'Save'}</button>
          <button onClick={handleClose} className="btn-3d" style={{ fontSize: '13px', padding: '8px 32px', minWidth: '120px' }}>Close</button>
        </div>

      </div>
    </div>
  );
}

export default ReportCancelledScrolls;
