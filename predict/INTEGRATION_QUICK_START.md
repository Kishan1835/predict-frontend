# Frontend-Backend Integration - Quick Start Guide

## 🚀 Getting Started

### Prerequisites

- Backend running on `http://localhost:3000`
- Frontend running on `http://localhost:5173`
- PostgreSQL database with test data (ITI 51)

---

## ✅ Step-by-Step Testing

### 1. Start the Backend

```powershell
cd d:\predictaLab\backend
npm start
# or
node src/server.js
```

Should see: `Server running on http://localhost:3000`

### 2. Start the Frontend

```powershell
cd d:\predictaLab\predict\predict
npm run dev
```

Should see: `Local: http://localhost:5173/`

### 3. Test NCVET Dashboard (Policy Maker Role)

#### Open Home Page

```
http://localhost:5173/
→ Navigate to /ncv/dashboard/home
```

**Expected Results:**

- ✅ Total Branches: Count from database
- ✅ Total Machines: Count from database
- ✅ Map loads
- ✅ Recent Complaints section loads

#### View Branches

```
http://localhost:5173/ncv/dashboard/branches
```

**Expected Results:**

- ✅ List of ITIs loads from `/api/iti`
- ✅ Each ITI card shows: Name, Address, Contact, ITI Score
- ✅ Status badge shows (Active/Critical/Maintenance)
- ✅ Click "View Full Details »" navigates to branch details

#### View Branch Details

```
http://localhost:5173/ncv/dashboard/branches/51
```

**Expected Results:**

- ✅ ITI name and info loads from `/api/iti/51`
- ✅ Machine count updated (Total/Working)
- ✅ Machine table shows real machines from `/api/machines?itiId=51`
- ✅ Activities section loads

---

### 4. Test Scheduling Page (Training Officer Role)

**Note:** Requires proper authentication with user having ITI_ID, Trade_ID, Batch

#### View Today's Schedule

```
http://localhost:5173/to/scheduling
```

**Expected Results (if schedule exists):**

- ✅ Table shows schedule entries
- ✅ Columns: Machine ID, Machine Name, Worker, Student, Duration, Status
- ✅ Data from `/api/maintenance/schedule/today?itiId=51&tradeId=51&batch=2024-2026`

**If no schedule exists:**

- ✅ Message: "No schedules for today"
- ✅ Suggestion to create one

#### Create a Schedule (via Postman)

```
POST http://localhost:3000/api/maintenance/schedule/auto
Content-Type: application/json

{
    "itiId": 51,
    "tradeId": 51,
    "batch": "2024-2026",
    "timeSlotMinutes": 60,
    "workerId": 1
}
```

Then refresh the Scheduling page to see the new schedule.

---

### 5. Test Machine Monitoring (Training Officer Role)

#### View Machine Monitoring

```
http://localhost:5173/to/machine-monitoring
```

**Expected Results:**

- ✅ Table loads with machines from `/api/machines?itiId=51`
- ✅ Columns: Machine ID, Machine Name, Type, Temp, Vibration, Current, Status
- ✅ Status badge color-coded:
  - 🟢 Green: HEALTHY
  - 🟡 Yellow: ALERT
  - 🔴 Red: CRITICAL
- ✅ Temperature, Current, Vibration show:
  - Real values if InfluxDB has data
  - "N/A" if no IoT data available
- ✅ Page auto-refreshes every 10 seconds

---

## 🧪 API Testing with Postman

### Test Endpoints

**1. Get all ITIs**

```
GET http://localhost:3000/api/iti
```

Should return array of ITI objects

**2. Get specific ITI**

```
GET http://localhost:3000/api/iti/51
```

Should return: `{ ITI_ID: 51, Name: "...", City: "...", ...}`

**3. Get all Machines for ITI**

```
GET http://localhost:3000/api/machines?itiId=51
```

Should return array of machine objects

**4. Get Today's Schedule**

```
GET http://localhost:3000/api/maintenance/schedule/today?itiId=51&tradeId=51&batch=2024-2026
```

Should return: `{ success: true, message: "...", data: [...] }`

**5. Create Schedule**

```
POST http://localhost:3000/api/maintenance/schedule/auto
Content-Type: application/json

{
    "itiId": 51,
    "tradeId": 51,
    "batch": "2024-2026",
    "timeSlotMinutes": 60,
    "workerId": 1
}
```

---

## 🔍 Debugging Tips

### Check Console Errors

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for red error messages
4. Check for network errors in Network tab

### Verify Backend is Running

```powershell
curl http://localhost:3000/api/iti
```

Should return JSON array

### Check Database Connection

In backend console, should see no connection errors

### Check API URL in Frontend

In `.env`:

```
VITE_API_URL=http://localhost:3000/api
```

### Enable CORS if needed

Backend already has CORS enabled, but if you get CORS error:

```javascript
// In backend app.js
app.use(cors());
```

---

## 📊 Expected Database State

### Sample Data to Test With

- **ITI**: ITI_ID = 51 (Exists in DB)
- **Students**: Multiple students in ITI 51
- **Machines**: Multiple machines in ITI 51
- **Trades**: Trade_ID = 51 in ITI 51
- **Workers**: At least one worker in ITI 51

### Check Database

```bash
# Using psql or Prisma Studio
npx prisma studio
```

Then navigate to:

1. ITI table → verify ITI 51 exists
2. Machines table → verify machines with ITI_ID = 51 exist
3. Students table → verify students with ITI_ID = 51 exist

---

## 🐛 Common Issues

### Issue: "Cannot GET /api/iti"

**Solution:**

- Verify backend is running on port 3000
- Check if routes are imported in app.js
- Ensure database is connected

### Issue: Empty tables on frontend

**Solution:**

- Backend returned empty array (no data in DB)
- Use `npx prisma studio` to verify data exists
- Check ITI_ID matches (should be 51)

### Issue: "Failed to load data" error

**Solution:**

- Check browser console for actual error
- Verify `VITE_API_URL` in .env
- Ensure backend is accessible
- Check CORS settings

### Issue: Machines showing "N/A" values

**Solution:**

- This is normal! Database only has basic info
- InfluxDB would have temp/vibration/current
- If you see machine names/types, database connection works

### Issue: Schedule shows empty

**Solution:**

- No schedules created for today
- Use Postman to create one with `/api/maintenance/schedule/auto`
- Refresh page to see the new schedule

---

## ✨ Features Implemented

### ✅ API Service Layer

- Centralized API calls in `src/Services/api.js`
- Functions for all main endpoints
- Automatic Authorization header injection
- Error handling for all calls

### ✅ Authentication Context

- Stores user data and access token
- Persists to localStorage
- Available throughout app via `useAuth()` hook

### ✅ Updated Components

1. **NCVET Home** - Real statistics from DB
2. **Branches List** - Real ITI data
3. **Branch Details** - Specific ITI details + machines
4. **Scheduling** - Today's real schedule
5. **Machine Monitoring** - Real machine data + IoT metrics

### ✅ Error Handling

- All components show error messages
- Loading states while fetching
- Graceful fallbacks

### ✅ Auto-Refresh

- Machine Monitoring refreshes every 10 seconds
- Shows last update time

---

## 🎯 Next Steps (Optional)

1. **Test Student Login**

   - Create student login page
   - Display student's assigned machines
   - Show student schedule

2. **Add Real-Time Updates**

   - WebSocket for live schedule updates
   - Real-time machine status changes

3. **Add CRUD Operations**

   - Create new ITIs
   - Add machines
   - Update maintenance logs

4. **Add Reports**

   - Generate PDF reports
   - Export data to Excel

5. **Add Notifications**
   - Show alerts for critical machines
   - Notifications for schedule changes

---

## 📚 Documentation

See detailed documentation in:

- `FRONTEND_BACKEND_INTEGRATION.md` - Complete integration guide
- `src/Services/api.js` - API function documentation
- Backend `README.md` - Backend endpoints

---

## ✅ Verification Checklist

- [ ] Backend running on http://localhost:3000
- [ ] Frontend running on http://localhost:5173
- [ ] Database has ITI 51 with data
- [ ] NCVET Home shows correct numbers
- [ ] Branches page lists ITIs from DB
- [ ] Branch details page loads ITI data
- [ ] Scheduling page shows schedule or "no data"
- [ ] Machine Monitoring page shows machines
- [ ] No console errors in DevTools
- [ ] No CORS errors
- [ ] API calls visible in Network tab (DevTools)

Once all checked ✅, the integration is working correctly!

---

**Status:** ✅ Integration Complete
**Last Updated:** December 1, 2025
