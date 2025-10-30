import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './ReportUserOperatorChang_Standard.css';
import './Button3D.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function ReportUserOperatorChang() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    userId: '',
    userName: '',
    empName: '',
    password: '',
    reEnterPassword: '',
    mobile: '',
    email: '',
    description: '',
    userType: '',
    userAvailabilityStatus: ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordMatch, setPasswordMatch] = useState(null);

  // Fetch user data on page load
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        setError('');

        const username = user?.username || user?.Name;
        if (!username) {
          setError('User not logged in');
          return;
        }

        console.log('Fetching user data for:', username);

        const response = await fetch(`${API_BASE}/api/user/profile?username=${username}`);

        if (!response.ok) {
          throw new Error('Failed to fetch user data');
        }

        const result = await response.json();
        console.log('User data received:', result);

        if (result.success && result.data && result.data.length > 0) {
          const userData = result.data[0];

          setFormData({
            userId: userData.Userid || userData.UserId || '',
            userName: userData.Name || username,
            empName: userData.Emp_Name || '',
            password: '',
            reEnterPassword: '',
            mobile: userData.User_Mobile || '',
            email: userData.User_Email || '',
            description: userData.Description || '',
            userType: userData.User_Type || '',
            userAvailabilityStatus: userData.User_Availability_Status || ''
          });

          // Convert image buffer to preview
          if (userData.Image && userData.Image.type === 'Buffer' && userData.Image.data) {
            try {
              const chunks = [];
              const data = userData.Image.data;
              const chunkSize = 8192;

              for (let i = 0; i < data.length; i += chunkSize) {
                chunks.push(String.fromCharCode.apply(null, data.slice(i, i + chunkSize)));
              }

              const base64String = btoa(chunks.join(''));
              setImagePreview(`data:image/jpeg;base64,${base64String}`);
            } catch (imgError) {
              console.error('Image conversion error:', imgError);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError('Failed to load user data');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const newFormData = {
      ...formData,
      [name]: value
    };

    setFormData(newFormData);

    // Password match validation
    if (name === 'password' || name === 'reEnterPassword') {
      const password = name === 'password' ? value : newFormData.password;
      const reEnterPassword = name === 'reEnterPassword' ? value : newFormData.reEnterPassword;

      if (password && reEnterPassword) {
        setPasswordMatch(password === reEnterPassword);
      } else {
        setPasswordMatch(null);
      }
    }

    if (error) setError('');
    if (success) setSuccess('');
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Validate form
  const validateForm = () => {
    if (!formData.userName.trim()) {
      setError('User Name is required');
      return false;
    }

    if (!formData.empName.trim()) {
      setError('Employee Name is required');
      return false;
    }

    // Only validate password if user is trying to change it
    if (formData.password || formData.reEnterPassword) {
      if (!formData.password) {
        setError('Password is required');
        return false;
      }

      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return false;
      }

      if (formData.password !== formData.reEnterPassword) {
        setError('Passwords do not match');
        return false;
      }
    }

    if (!formData.mobile.trim()) {
      setError('Mobile number is required');
      return false;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }

    return true;
  };

  // Handle save
  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('userName', formData.userName.trim());
      formDataToSend.append('empName', formData.empName.trim());
      formDataToSend.append('password', formData.password || ''); // Empty if not changing
      formDataToSend.append('mobile', formData.mobile.trim());
      formDataToSend.append('email', formData.email.trim());
      formDataToSend.append('description', formData.description.trim());

      if (imageFile) {
        formDataToSend.append('userImage', imageFile);
      }

      console.log('Sending update request...');

      const response = await fetch(`${API_BASE}/api/user/update-profile`, {
        method: 'POST',
        body: formDataToSend
      });

      const contentType = response.headers.get('content-type');
      let data;

      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('Non-JSON response:', text);
        setError(`Server error: ${text.substring(0, 200)}`);
        return;
      }

      console.log('Response data:', data);

      if (response.ok && data.success) {
        setSuccess(data.message || 'Profile updated successfully!');
        // Reset password fields
        setFormData(prev => ({
          ...prev,
          password: '',
          reEnterPassword: ''
        }));
        setPasswordMatch(null);
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(`Network error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Handle close
  const handleClose = () => {
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <div className="report-user-operator-container">
        <div className="report-user-operator-form">
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="spinner"></div>
            <p>Loading user data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="report-user-operator-container">
      <div className="report-user-operator-form">
        <h2 className="form-title">Update User Profile</h2>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <div className="form-grid">
          {/* User Name (Default - Login User) */}
          <div className="form-group">
            <label className="form-label">User Name *</label>
            <input
              type="text"
              name="userName"
              value={formData.userName}
              onChange={handleInputChange}
              className="form-input"
              readOnly
              style={{ backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
            />
          </div>

          {/* Image Upload */}
          <div className="form-group" style={{ gridColumn: '1 / -1', textAlign: 'center' }}>
            <label className="form-label">Profile Image</label>
            <div className="image-upload-container">
              <div className="image-preview-circle">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="preview-image" />
                ) : (
                  <div className="placeholder-circle">
                    <span>📷</span>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="file-input"
                id="imageUpload"
              />
              <label htmlFor="imageUpload" className="file-input-label">
                Choose Image
              </label>
            </div>
          </div>

          {/* Employee Name */}
          <div className="form-group">
            <label className="form-label">Employee Name *</label>
            <input
              type="text"
              name="empName"
              value={formData.empName}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter employee name"
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Leave blank to keep current"
            />
          </div>

          {/* Re-enter Password */}
          <div className="form-group">
            <label className="form-label">Re-enter Password</label>
            <input
              type="password"
              name="reEnterPassword"
              value={formData.reEnterPassword}
              onChange={handleInputChange}
              className={`form-input ${passwordMatch === true ? 'input-success' :
                passwordMatch === false ? 'input-error' : ''
                }`}
              placeholder="Re-enter password"
            />
            {passwordMatch === true && (
              <span className="match-indicator success">✓ Passwords match</span>
            )}
            {passwordMatch === false && (
              <span className="match-indicator error">✗ Passwords do not match</span>
            )}
          </div>

          {/* Mobile */}
          <div className="form-group">
            <label className="form-label">Mobile *</label>
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter mobile number"
            />
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter email address"
            />
          </div>

          {/* Description */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="form-textarea"
              rows="5"
              placeholder="Enter description..."
            />
          </div>
        </div>

        {/* Success Message - appears above buttons after save */}
        {success && (
          <div className="alert alert-success" style={{ marginTop: '16px' }}>
            {success}
          </div>
        )}

        {/* Buttons */}
        <div className="button-container">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-3d btn-save"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>

          <button
            onClick={handleClose}
            className="btn-3d btn-close"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportUserOperatorChang;
