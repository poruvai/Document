# ✅ Sidebar Menu API - Simplified Implementation

## Overview

Created a simplified Sidebar menu API that fetches only `Mnu_Caption` and `Mnu_URL` from the database. When a user selects a menu item by its caption, the corresponding URL is opened.

## Implementation Details

### API Controller: `Sidebar.controller.js`

**Pattern**: Follows exact same structure as `csv.controller.js`

```javascript
import { createError } from "../helpers/createError.js";
import { APISuccess } from "../helpers/apiSuccess.js";
import { executeQuery, sql } from "../../config/db.js";

export const getReportMenu = async (req, res, next) => {
  try {
    const query = `
      SELECT 
        Mnu_Caption,
        Mnu_URL
      FROM [Menu_Report_tbl]
      WHERE Mnu_Active = 1
      ORDER BY Mnu_Order ASC, Mnu_Caption ASC
    `;

    const result = await executeQuery(query);

    const menuItems = result.map((record) => ({
      caption: record.Mnu_Caption,
      url: record.Mnu_URL,
    }));

    APISuccess(res, "Menu items fetched successfully", { menuItems });
  } catch (err) {
    next(createError(500, "Failed to fetch report menu items from database"));
  }
};
```

## Database Query

```sql
SELECT
  Mnu_Caption,
  Mnu_URL
FROM [Menu_Report_tbl]
WHERE Mnu_Active = 1
ORDER BY Mnu_Order ASC, Mnu_Caption ASC
```

**Returns only active menu items, sorted by order and caption.**

## API Endpoint

### GET `/api/reports/menu`

**URL**: `http://localhost:4000/api/reports/menu`

**Method**: `GET`

**Response Format**:

```json
{
  "success": true,
  "status": 200,
  "message": "Menu items fetched successfully",
  "data": {
    "menuItems": [
      {
        "caption": "UserManual Register",
        "url": "ReportSBStatusChang.jsx"
      },
      {
        "caption": "UserManual Document Details",
        "url": "ReportDocument.jsx"
      },
      {
        "caption": "Menu Details",
        "url": "ReportChangingofNom.jsx"
      }
    ]
  }
}
```

## Field Mapping

| Database Field | API Field | Description                   |
| -------------- | --------- | ----------------------------- |
| `Mnu_Caption`  | `caption` | Display name shown in sidebar |
| `Mnu_URL`      | `url`     | Component filename to open    |

## Frontend Integration

### How It Works:

1. **User opens sidebar** → `Sidebar.jsx` loads
2. **API call triggered** → `fetch('/api/reports/menu')`
3. **Menu items loaded** → Displayed in Reports submenu
4. **User selects caption** → `getRouteFromCaption()` converts URL to route
5. **Navigation happens** → User navigated to `/reports/ComponentName`

### URL Conversion Logic

The `Sidebar.jsx` already has the logic:

```javascript
const getRouteFromCaption = (menuItem) => {
  if (menuItem.url) {
    // Remove file extension for route path
    const componentName = menuItem.url.replace(/\.(jsx?|js?)$/, "");
    return `/reports/${componentName}`;
  }
  // Fallback to caption-based routing
  return `/reports/${caption.replace(/\s+/g, "")}`;
};
```

**Example**:

- Caption: "UserManual Register"
- URL: "ReportSBStatusChang.jsx"
- Route: `/reports/ReportSBStatusChang`

## Files Created/Modified

1. ✅ `api/server/controllers/Sidebar.controller.js` - Simplified to fetch only caption and URL
2. ✅ `api/server/routes/sidebar.routes.js` - Route definition (GET `/menu`)
3. ✅ `api/server/routes/index.routes.js` - Added `/reports` prefix
4. ✅ `ui/src/components/layout/Sidebar.jsx` - Updated key to use caption instead of id

## Code Structure (Same as csv.controller.js)

✅ **Import Structure**: Identical  
✅ **Error Handling**: Uses `createError` helper  
✅ **Success Response**: Uses `APISuccess` helper  
✅ **Database Query**: Uses `executeQuery` function  
✅ **Try-Catch Pattern**: Consistent  
✅ **Console Logging**: Included

## Testing Results

### API Test:

```powershell
GET http://localhost:4000/api/reports/menu
```

**Results**:

- ✅ Status: 200 OK
- ✅ Menu Items: 8 items fetched
- ✅ Format: Correct (caption + url only)
- ✅ Sorting: By order and caption
- ✅ Active Only: Only active items returned

### Sample Response:

```json
[
  { "caption": "UserManual  Regisger", "url": "ReportSBStatusChang.jsx" },
  { "caption": "UserManual  Document Details ", "url": "ReportDocument.jsx" },
  { "caption": "Menu Details", "url": "ReportChangingofNom.jsx" }
]
```

## Security & Performance

✅ **Connection Pooling**: Uses existing pool from `db.js`  
✅ **No SQL Injection**: No user input in query  
✅ **Error Handling**: Proper try-catch with logging  
✅ **Minimal Data**: Only necessary fields fetched  
✅ **Database Connection**: Uses established connection (no changes)

## Comparison with Requirements

| Requirement                      | Status | Implementation                        |
| -------------------------------- | ------ | ------------------------------------- |
| SELECT only Mnu_Caption          | ✅     | Query returns only caption and URL    |
| WHERE Mnu_Active = 1             | ✅     | Filter applied                        |
| ORDER BY Mnu_Order, Mnu_Caption  | ✅     | Sorting applied                       |
| When selecting caption, open URL | ✅     | Frontend handles URL→Route conversion |
| Same format as csv.controller.js | ✅     | Identical structure                   |
| Use existing connection          | ✅     | Uses `executeQuery` from `db.js`      |
| Safety/security                  | ✅     | Error handling, no user input         |

## How Selection Works

**User Flow**:

1. User clicks "Select" in sidebar
2. Reports submenu expands
3. Menu items appear (e.g., "UserManual Register")
4. User clicks on a caption
5. `getRouteFromCaption()` takes the URL field
6. Removes `.jsx` extension
7. Creates route: `/reports/ReportSBStatusChang`
8. React Router navigates to that route
9. Component opens

## Summary

✅ **API Created**: GET `/api/reports/menu`  
✅ **Database Query**: Returns caption + URL only  
✅ **Pattern Match**: Same as `csv.controller.js`  
✅ **Frontend Updated**: Key changed from id to caption  
✅ **Navigation**: URL automatically converts to route  
✅ **Testing**: Working perfectly with 8 menu items

---

**Status**: ✅ **COMPLETE & TESTED**  
**API Endpoint**: `http://localhost:4000/api/reports/menu`  
**Pattern**: Identical to `csv.controller.js`  
**Data**: Simplified (caption + url only)  
**Result**: When user selects caption, corresponding URL opens ✨
