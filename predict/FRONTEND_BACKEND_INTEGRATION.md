# Frontend-Backend Integration Guide

## Overview

The frontend has been successfully connected to the backend APIs. All static data has been replaced with real API calls to fetch data from the PostgreSQL database.

---

## Architecture

### API Service Layer (`src/Services/api.js`)

Central hub for all backend API communication with organized endpoints:

- **ITI Endpoints**: Fetch all ITIs and individual ITI details
- **Students Endpoints**: Login, fetch student details and assigned machines
- **Machines Endpoints**: Fetch all machines or individual machine details
- **Maintenance Schedule Endpoints**: Fetch today's schedule and create auto-schedules
- **Maintenance Log Endpoints**: Fetch logs and mark maintenance as solved
- **Inventory Endpoints**: Fetch inventory items
- **Workers Endpoints**: Fetch workers by ITI

### Auth Context (`src/context/AuthContext.jsx`)

Manages authentication state:

- Stores user data and access token
- Persists auth state in localStorage
- Provides auth state to all components

### Custom Hook (`src/context/useAuth.js`)

Simple hook to access auth context in any component

---

## Updated Components

### 1. **NCVET Home Page** (`src/dashboard/NCVET/Home.jsx`)

**Changes:**

- Fetches total branches from `/api/iti`
- Fetches total machines from `/api/machines`
- Shows real data instead of hardcoded values

**Example:**

```javascript
const [itis, machines] = await Promise.all([
  fetchAllITIs(),
  fetchAllMachines(null, accessToken),
]);
```

### 2. **Branches Page** (`src/dashboard/NCVET/BranchesPage.jsx`)

**Changes:**

- Fetches ITI list from `/api/iti`
- Displays real ITI data with status, contact, score
- Links use ITI_ID instead of array index

**API Endpoint:**

```
GET /api/iti
```

### 3. **Branch Details Page** (`src/dashboard/NCVET/BranchDetailsPage.jsx`)

**Changes:**

- Fetches specific ITI data using ITI_ID
- Fetches machines for that ITI
- Shows machine health status
- Real activity log (placeholder data in UI)

**API Endpoints:**

```
GET /api/iti/{itiId}
GET /api/machines?itiId={itiId}
```

### 4. **Scheduling Page** (`src/dashboard/TO/SchedulingPage.jsx`)

**Changes:**

- Fetches today's schedule from `/api/maintenance/schedule/today`
- Uses student's ITI_ID, Trade_ID, and Batch from auth context
- Shows real-time schedule data with student/worker/machine details
- Displays schedule status (Scheduled/Completed)

**API Endpoint:**

```
GET /api/maintenance/schedule/today?itiId=51&tradeId=51&batch=2024-2026
```

### 5. **Machine Monitoring Page** (`src/dashboard/TO/MachineMonitoring.jsx`)

**Changes:**

- Fetches machines from database (`/api/machines`)
- Attempts to enrich with InfluxDB IoT data
- Falls back to database-only if InfluxDB unavailable
- Auto-refreshes every 10 seconds
- Shows machine health status with color coding

**API Endpoint:**

```
GET /api/machines?itiId={itiId}
```

---

## Configuration

### Environment Variables (`.env`)

```properties
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:3000/api
```

Change `VITE_API_URL` for different environments:

- **Local**: `http://localhost:3000/api`
- **Production**: `https://your-backend-url.com/api`

---

## API Call Flow

### Authenticated Requests

All API calls include the access token from the auth context:

```javascript
const headers = {
  "Content-Type": "application/json",
};
if (accessToken) {
  headers["Authorization"] = `Bearer ${accessToken}`;
}
```

### Error Handling

All components include error handling:

```javascript
if (error) {
  return <div className="bg-red-100...">Error message</div>;
}
```

---

## Usage Examples

### Fetch ITI Data in a Component

```javascript
import { useAuth } from "../context/useAuth";
import { fetchAllITIs } from "../Services/api";

function MyComponent() {
  const { accessToken } = useAuth();
  const [itis, setItis] = useState([]);

  useEffect(() => {
    fetchAllITIs().then((data) => setItis(data));
  }, []);

  return <div>{/* render ITIs */}</div>;
}
```

### Access Current User Data

```javascript
import { useAuth } from "../context/useAuth";

function MyComponent() {
  const { user, accessToken, logout } = useAuth();

  return (
    <div>
      <p>Hello, {user?.Name}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Fetch Specific Machine

```javascript
import { fetchMachineById } from "../Services/api";

const machine = await fetchMachineById(21, accessToken);
console.log(machine);
// {
//   Machine_ID: 21,
//   Machine_Name: "Lathe Machine - HMT",
//   Type: "Lathe",
//   Status: "HEALTHY",
//   ...
// }
```

---

## Testing the Integration

### Prerequisites

1. Backend running on `http://localhost:3000`
2. Database populated with test data
3. Frontend running on `http://localhost:5173`

### Test Workflow

**1. Login (if needed)**

```javascript
const result = await loginStudent("aditya.pawar@example.com", "password");
// Returns: { message, student, accessToken }
```

**2. View Dashboard**

- Go to NCVET home page
- Should see total branches and machines from DB

**3. View Branches**

- Navigate to Branches page
- Should see list of ITIs from database

**4. View Branch Details**

- Click on an ITI
- Should see machines and details for that ITI

**5. View Schedule**

- Navigate to TO > Scheduling
- Should see today's schedule if any exists
- Or see "No schedules for today" message

**6. View Machines**

- Navigate to TO > Machine Monitoring
- Should see real machine data with status

---

## Backend API Endpoints Used

### ITI Management

```
GET /api/iti                          - Get all ITIs
GET /api/iti/{itiId}                 - Get ITI details
```

### Students

```
POST /api/students/login              - Login student
GET /api/students/{studentId}         - Get student info
GET /api/students/{studentId}/machines - Get assigned machines
```

### Machines

```
GET /api/machines                     - Get all machines
GET /api/machines                     - Get machines by ITI (?itiId=51)
GET /api/machines/{machineId}         - Get machine details
```

### Maintenance Schedule

```
GET /api/maintenance/schedule/today   - Get today's schedule (?itiId=51&tradeId=51&batch=2024-2026)
POST /api/maintenance/schedule/auto   - Create auto schedule
```

### Maintenance Logs

```
GET /api/maintenance                  - Get maintenance logs
POST /api/maintenance/mark-solved     - Mark maintenance solved
```

---

## Common Issues & Solutions

### Issue: CORS Error

**Solution:** Ensure backend is running and `VITE_API_URL` is correct

### Issue: "No data to display"

**Solution:**

- Verify test data exists in database
- Check if you're using correct ITI_ID
- Run `npm run seed` on backend if needed

### Issue: Schedule is empty

**Solution:**

- Use the endpoint to create a schedule first:
  ```
  POST /api/maintenance/schedule/auto
  {
    "itiId": 51,
    "tradeId": 51,
    "batch": "2024-2026",
    "timeSlotMinutes": 60,
    "workerId": 1
  }
  ```

### Issue: Machine Monitoring shows "N/A"

**Solution:**

- Database data is shown (Machine_Name, Type, Status)
- IoT data (temperature, current, vibration) requires InfluxDB
- Component gracefully falls back if InfluxDB unavailable

---

## Next Steps

1. **Add Student Dashboard** - Show student's assigned machines and schedule
2. **Add Login Page Integration** - Connect Clerk auth with custom student login
3. **Add Maintenance Functions** - Implement maintenance log updates from frontend
4. **Add Real-Time Updates** - WebSocket for live schedule and IoT updates
5. **Add File Uploads** - Report generation and attachments
6. **Add Forms** - Create new schedules, machines, ITIs from UI

---

## File Changes Summary

**Created:**

- `src/Services/api.js` - API service layer
- `src/context/AuthContext.jsx` - Auth context provider
- `src/context/useAuth.js` - useAuth hook

**Updated:**

- `src/main.jsx` - Added AuthProvider
- `src/dashboard/NCVET/Home.jsx` - Real data fetching
- `src/dashboard/NCVET/BranchesPage.jsx` - Real ITI data
- `src/dashboard/NCVET/BranchDetailsPage.jsx` - Real ITI details
- `src/dashboard/TO/SchedulingPage.jsx` - Real schedule data
- `src/dashboard/TO/MachineMonitoring.jsx` - Real machine data
- `.env` - Added API URL

---

## Contact & Support

For issues or questions:

1. Check console for error messages
2. Verify backend is running
3. Check API endpoints in Postman
4. Review response data structure
