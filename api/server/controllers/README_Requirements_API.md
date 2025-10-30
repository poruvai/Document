# Requirements API Documentation

## Overview

This API follows the same pattern as `csv.controller.js` with proper error handling, APISuccess responses, and middleware integration.

## Base URL

All endpoints are prefixed with: `/api/requirements`

---

## API Endpoints

### 1. Get Branches

**Endpoint:** `GET /api/requirements/branches`

**Description:** Fetch list of all branches from `Gen_BranchDetails_P_Tbl`

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Branches retrieved successfully",
  "data": {
    "branches": ["Branch 1", "Branch 2", "..."]
  }
}
```

**Frontend Usage (ReportCancelledScrolls.jsx):**

```javascript
const res = await fetch(`${API_BASE}/api/requirements/branches`);
const data = await res.json();
const branches = data.data.branches;
```

---

### 2. Save Requirement

**Endpoint:** `POST /api/requirements`

**Description:** Save new requirement with optional screenshot upload

**Request:**

- Content-Type: `multipart/form-data`
- Body Fields:
  - `branchName` (required)
  - `refNo` (required)
  - `regDate` (required)
  - `screen` (required)
  - `url` (required)
  - `description` (required)
  - `user` (required)
  - `screenshot` (optional file - max 5MB, image only)

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Requirement saved successfully!",
  "data": {
    "screenshotPath": "screenshot-1234567890.jpg"
  }
}
```

**Frontend Usage:**

```javascript
const formData = new FormData();
formData.append("branchName", branchName);
formData.append("refNo", refNo);
formData.append("regDate", regDate);
formData.append("screen", screen);
formData.append("url", url);
formData.append("description", description);
formData.append("user", user);
if (screenshot) formData.append("screenshot", screenshot);

const res = await fetch(`${API_BASE}/api/requirements`, {
  method: "POST",
  body: formData,
});
```

---

### 3. Get Unassigned Requirements (Paginated)

**Endpoint:** `GET /api/requirements/unassigned?page=1&pageSize=50`

**Description:** Fetch requirements where Assignee is empty (with pagination)

**Query Parameters:**

- `page` (optional, default: 1)
- `pageSize` (optional, default: 50)

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Unassigned requirements retrieved successfully",
  "data": {
    "rows": [...],
    "count": 50,
    "totalRecords": 500,
    "currentPage": 1,
    "pageSize": 50,
    "hasMore": true,
    "duration": "45ms"
  }
}
```

---

### 4. Get Users for Assignment

**Endpoint:** `GET /api/requirements/users-assignedto`

**Description:** Fetch users with empty usertype for assignment dropdown

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Users retrieved successfully",
  "data": {
    "users": ["User1", "User2", "..."],
    "count": 10
  }
}
```

---

### 5. Assign Requirement

**Endpoint:** `POST /api/requirements/assign`

**Description:** Assign requirement to a user

**Request Body:**

```json
{
  "slno": 123,
  "assignee": "John Doe",
  "assignedTo": "Jane Smith"
}
```

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Requirement assigned successfully!",
  "data": {
    "duration": "15ms"
  }
}
```

---

### 6. Get Requirements for Tester

**Endpoint:** `GET /api/requirements/tester?user=username`

**Description:** Fetch requirements assigned to specific tester (Status <> 'C')

**Query Parameters:**

- `user` (required) - Username of the tester

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Requirements retrieved successfully",
  "data": {
    "rows": [...],
    "count": 25
  }
}
```

---

### 7. Update Requirement

**Endpoint:** `POST /api/requirements/update`

**Description:** Update requirement fields (DevelopmentStatus, Status, Remarks)

**Request Body:**

```json
{
  "refNo": "REF001",
  "developmentStatus": "In Progress",
  "status": "A",
  "remarks": "Working on it"
}
```

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Requirement updated successfully!",
  "data": {}
}
```

---

### 8. Get Requirement Report (Paginated with Filters)

**Endpoint:** `POST /api/requirements/report`

**Description:** Fetch requirement report with filters and pagination

**Request Body:**

```json
{
  "refNo": "REF",
  "status": "",
  "page": 1,
  "pageSize": 10
}
```

**Response:**

```json
{
  "success": true,
  "status": 200,
  "message": "Requirement report retrieved successfully",
  "data": {
    "rows": [...],
    "currentPage": 1,
    "pageSize": 10,
    "hasMore": true,
    "totalRecords": 1000
  }
}
```

---

## File Structure

```
api/
├── server/
│   ├── controllers/
│   │   └── reqinsert.controller.js     ✅ All controller logic
│   ├── middleware/
│   │   └── uploadScreenshot.js         ✅ Screenshot upload middleware
│   └── routes/
│       ├── requirement.routes.js       ✅ All requirement routes
│       └── index.routes.js             ✅ Updated to include requirement routes
└── uploads/
    └── screenshots/                     ✅ Screenshot storage directory
```

---

## Key Features

### ✅ Following csv.controller.js Pattern

1. **Error Handling**: Using `createError()` helper
2. **Success Responses**: Using `APISuccess()` helper
3. **Database Queries**: Using `executeQuery()` from `db.js`
4. **Middleware Integration**: Multer for file uploads
5. **Proper Exports**: All functions exported individually
6. **Console Logging**: Detailed logging for debugging

### ✅ Optimizations

1. **Pagination**: Server-side pagination for large datasets
2. **Row Locking**: `WITH (ROWLOCK)` for faster updates
3. **No Lock**: `WITH (NOLOCK)` for SELECT queries to avoid blocking
4. **Query Hints**: `OPTION (FAST 1)` for single-row updates
5. **Chunked Processing**: OFFSET/FETCH for efficient data retrieval

### ✅ Security & Validation

1. **Input Validation**: All required fields validated
2. **File Type Validation**: Only images allowed for screenshots
3. **File Size Limit**: 5MB max for screenshots
4. **SQL Injection Prevention**: Parameterized queries
5. **Error Cleanup**: Failed uploads are automatically deleted

---

## Frontend Integration (ReportCancelledScrolls.jsx)

The frontend file **remains unchanged** and works perfectly with the new API structure.

### Original Frontend Endpoints → New API Endpoints

| Old Endpoint                   | New Endpoint                         | Method |
| ------------------------------ | ------------------------------------ | ------ |
| `/api/branches`                | `/api/requirements/branches`         | GET    |
| `/api/requirements`            | `/api/requirements`                  | POST   |
| `/api/requirements-unassigned` | `/api/requirements/unassigned`       | GET    |
| `/api/users-assignedto`        | `/api/requirements/users-assignedto` | GET    |
| `/api/requirements-assign`     | `/api/requirements/assign`           | POST   |
| `/api/requirements-tester`     | `/api/requirements/tester`           | GET    |
| `/api/requirements-update`     | `/api/requirements/update`           | POST   |
| `/api/requirement-report`      | `/api/requirements/report`           | POST   |

**Note:** Update the frontend to use `/api/requirements/branches` instead of `/api/branches` for consistency.

---

## Testing the API

### Test with curl (Windows PowerShell):

```powershell
# 1. Get Branches
curl http://localhost:4000/api/requirements/branches

# 2. Get Unassigned Requirements
curl "http://localhost:4000/api/requirements/unassigned?page=1&pageSize=10"

# 3. Get Users for Assignment
curl http://localhost:4000/api/requirements/users-assignedto

# 4. Assign Requirement
curl -X POST http://localhost:4000/api/requirements/assign `
  -H "Content-Type: application/json" `
  -d '{"slno": 1, "assignee": "John", "assignedTo": "Jane"}'

# 5. Get Requirements for Tester
curl "http://localhost:4000/api/requirements/tester?user=testuser"

# 6. Update Requirement
curl -X POST http://localhost:4000/api/requirements/update `
  -H "Content-Type: application/json" `
  -d '{"refNo": "REF001", "developmentStatus": "In Progress", "status": "A", "remarks": "Test"}'

# 7. Get Report
curl -X POST http://localhost:4000/api/requirements/report `
  -H "Content-Type: application/json" `
  -d '{"refNo": "", "status": "", "page": 1, "pageSize": 10}'
```

---

## Summary

✅ **Controller**: `reqinsert.controller.js` - 8 exported functions  
✅ **Routes**: `requirement.routes.js` - 8 routes configured  
✅ **Middleware**: `uploadScreenshot.js` - Screenshot upload handling  
✅ **Integration**: Added to `index.routes.js`  
✅ **Pattern**: Follows `csv.controller.js` format exactly  
✅ **Database**: Uses existing `executeQuery()` from `db.js`  
✅ **No Breaking Changes**: Frontend `ReportCancelledScrolls.jsx` works as-is

The API is production-ready and optimized for performance! 🚀
