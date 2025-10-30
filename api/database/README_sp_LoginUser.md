# Login Stored Procedure Documentation

## Stored Procedure: `sp_LoginUser`

### Purpose

Authenticates a user by validating their username and password against the database.

### Syntax

```sql
EXEC [sp_LoginUser] @Name, @Password, @Status OUTPUT, @StatusMsg OUTPUT
```

### Parameters

#### Input Parameters:

- `@Name` (NVARCHAR(255)) - The username to authenticate
- `@Password` (NVARCHAR(255)) - The user's password

#### Output Parameters:

- `@Status` (VARCHAR(10)) - HTTP-like status code
  - `'200'` - Success
  - `'401'` - Unauthorized (invalid credentials)
  - `'500'` - Server error
- `@StatusMsg` (NVARCHAR(MAX)) - Status message describing the result

### Return Values

On successful authentication, returns a result set with:

- `UserId` (INT) - The user's unique identifier
- `Name` (NVARCHAR) - The username

On failure, returns no result set (only output parameters contain error info).

### Examples

#### Example 1: Direct Execution

```sql
-- Simple execution (parameters only)
EXEC [sp_LoginUser] 'poruvai', '2255'
```

#### Example 2: With Output Parameters

```sql
-- Execution with status capture
DECLARE @Status VARCHAR(10), @StatusMsg NVARCHAR(MAX);
EXEC [sp_LoginUser] 'poruvai', '2255', @Status OUTPUT, @StatusMsg OUTPUT;
SELECT @Status AS Status, @StatusMsg AS StatusMsg;
```

#### Example 3: From Node.js API

```javascript
// Using the executeProcedure function
const result = await executeProcedure("sp_LoginUser", [
  { name: "Name", type: sql.NVarChar, value: "poruvai" },
  { name: "Password", type: sql.NVarChar, value: "2255" },
]);

// Result object:
// {
//   status: 200,
//   message: "Login successful",
//   data: [{ UserId: 1, Name: "poruvai" }]
// }
```

### Response Scenarios

#### Success Response (Status: 200)

```javascript
{
  status: 200,
  message: "Login successful",
  data: [
    {
      UserId: 1,
      Name: "poruvai"
    }
  ]
}
```

#### Invalid Credentials (Status: 401)

```javascript
{
  status: 401,
  message: "Invalid username or password",
  data: []
}
```

#### Server Error (Status: 500)

```javascript
{
  status: 500,
  message: "Error details...",
  data: []
}
```

### Setup Instructions

1. **Create the Stored Procedure**

   ```sql
   -- Run the sp_LoginUser.sql script
   -- Located at: api/database/sp_LoginUser.sql
   ```

2. **Test the Procedure**

   ```sql
   -- Run the test script
   -- Located at: api/database/test_sp_LoginUser.sql
   ```

3. **Verify Users Table**
   ```sql
   -- Make sure you have a Users table with:
   SELECT UserId, Name, Password FROM Users;
   ```

### API Endpoint Integration

The stored procedure is integrated with the API at:

```
POST /api/user/login
```

**Request Body:**

```json
{
  "name": "poruvai",
  "password": "2255"
}
```

**Success Response:**

```json
{
  "status": 200,
  "message": "Login successful",
  "data": [
    {
      "UserId": 1,
      "Name": "poruvai"
    }
  ]
}
```

### Security Notes

⚠️ **WARNING**: This implementation stores passwords in plain text!

For production environments, you should:

1. Hash passwords using bcrypt or similar
2. Never store plain text passwords
3. Use parameterized queries (already implemented)
4. Implement rate limiting
5. Add account lockout after failed attempts
6. Use HTTPS for all requests
7. Implement JWT or session tokens

### Database Schema

The procedure expects a `Users` table with this structure:

```sql
CREATE TABLE Users (
    UserId INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(255) NOT NULL UNIQUE,
    Password NVARCHAR(255) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);
```

### Troubleshooting

**Issue**: Procedure returns 401 even with correct credentials

- Check if user exists: `SELECT * FROM Users WHERE Name = 'poruvai'`
- Verify password matches exactly (case-sensitive)
- Check for extra spaces in username or password

**Issue**: Procedure not found

- Verify procedure exists: `SELECT * FROM sys.procedures WHERE name = 'sp_LoginUser'`
- Make sure you're in the correct database
- Run the creation script again

**Issue**: Output parameters not working

- Ensure you're declaring OUTPUT parameters in the EXEC statement
- Use VARCHAR(10) for Status, not INT
- Use NVARCHAR(MAX) for StatusMsg

### Testing Checklist

- [ ] Stored procedure created successfully
- [ ] Test with valid credentials - returns 200
- [ ] Test with invalid password - returns 401
- [ ] Test with non-existent user - returns 401
- [ ] Verify user data is returned (without password)
- [ ] Test from API endpoint
- [ ] Test from UI login page
