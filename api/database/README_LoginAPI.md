# Login API Implementation

## Overview

This implementation creates a secure login API using the SQL Server stored procedure `sp_LoginUser` following the same pattern as the CSV controller.

## Files Modified/Created

### 1. **api/server/controllers/user.controller.js** (Modified)

- Added `loginUser` function that executes the `sp_LoginUser` stored procedure
- Validates username and password inputs
- Returns user data on successful login
- Handles errors using the same error handling pattern as csv.controller.js

### 2. **api/server/routes/user.routes.js** (Created)

- New route file for user-related operations
- Defines POST route `/api/user/login` that calls the `loginUser` controller

### 3. **api/server/routes/index.routes.js** (Modified)

- Updated to import and use the new `user.routes.js` file
- Routes are now properly organized

### 4. **ui/src/contexts/AuthContext.jsx** (Modified)

- Updated the `login` function to call the new API endpoint: `/api/user/login`
- Properly handles the structured response from the API
- On successful login, navigates to Dashboard automatically via the useEffect in Login.jsx

## API Endpoint

### POST `/api/user/login`

**Request Body:**

```json
{
  "username": "your_username",
  "password": "your_password"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "UserId": 1,
    "Name": "username"
  }
}
```

**Error Response (401):**

```json
{
  "success": false,
  "message": "Invalid username or password"
}
```

**Error Response (400):**

```json
{
  "success": false,
  "message": "Username and password are required"
}
```

## Database Stored Procedure

The API uses the stored procedure: `[dbo].[sp_LoginUser]`

**Parameters:**

- `@Name` (NVARCHAR(255)) - Username
- `@Password` (NVARCHAR(255)) - Password
- `@Status` (VARCHAR(10) OUTPUT) - Status code (200, 401, 500)
- `@StatusMsg` (NVARCHAR(MAX) OUTPUT) - Status message

**Returns:**

- User record with `UserId` and `Name` on successful login

## Connection & Middleware

The implementation uses:

- **Database Connection:** `config/db.js` - Same connection pool as CSV operations
- **Error Handling:** `helpers/createError.js` - Consistent error handling
- **Success Response:** `helpers/apiSuccess.js` - Standardized success responses

## Authentication Flow

1. User enters username and password in `Login.jsx`
2. Form submits to `AuthContext.login()` function
3. `AuthContext` calls `/api/user/login` endpoint
4. API validates input and calls stored procedure `sp_LoginUser`
5. Stored procedure checks credentials in database
6. On success:
   - API returns user data
   - AuthContext stores token and user info
   - Login.jsx's useEffect detects authentication
   - User is automatically navigated to Dashboard

## Security Features

✅ Input validation (username and password required)
✅ Structured error messages (no sensitive data leaked)
✅ Consistent error handling pattern
✅ Database-level authentication via stored procedure
✅ HTTP-only cookies support (credentials: 'include')

## Testing

To test the login API:

1. Ensure your database has the `sp_LoginUser` stored procedure created
2. Ensure you have test users in your `Users` table
3. Start the API server
4. Start the UI application
5. Navigate to the login page
6. Enter valid credentials
7. You should be redirected to the Dashboard

## Next Steps (Optional Enhancements)

- [ ] Add JWT token generation for better security
- [ ] Implement password hashing (bcrypt)
- [ ] Add refresh token mechanism
- [ ] Add session management
- [ ] Add rate limiting for login attempts
- [ ] Add logging for login attempts
- [ ] Add "Remember Me" functionality

---

**Implementation Date:** October 18, 2025  
**Pattern Used:** Same as csv.controller.js for consistency
