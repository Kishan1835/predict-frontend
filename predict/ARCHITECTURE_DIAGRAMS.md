# Data Flow & Architecture Diagrams

## 1. Overall System Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                          WEB BROWSER                                  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │           REACT FRONTEND (Vite + React Router)              │    │
│  │                                                              │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │              Components                              │   │    │
│  │  │  ├─ Home (NCVET)                                     │   │    │
│  │  │  ├─ Branches                                         │   │    │
│  │  │  ├─ Branch Details                                   │   │    │
│  │  │  ├─ Scheduling                                       │   │    │
│  │  │  └─ Machine Monitoring                               │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  │                           │                                  │    │
│  │                           ▼                                  │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │  Auth Context + useAuth Hook                        │   │    │
│  │  │  ├─ Stores: user, accessToken                       │   │    │
│  │  │  ├─ Methods: login, logout                          │   │    │
│  │  │  └─ Persistence: localStorage                       │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  │                           │                                  │    │
│  │                           ▼                                  │    │
│  │  ┌──────────────────────────────────────────────────────┐   │    │
│  │  │  API Service Layer (api.js)                         │   │    │
│  │  │  ├─ fetchAllITIs()                                  │   │    │
│  │  │  ├─ fetchITIById()                                  │   │    │
│  │  │  ├─ fetchAllMachines()                              │   │    │
│  │  │  ├─ fetchTodaySchedule()                            │   │    │
│  │  │  └─ ... 10+ more functions                          │   │    │
│  │  └──────────────────────────────────────────────────────┘   │    │
│  │                           │                                  │    │
│  └───────────────────────────┼──────────────────────────────────┘    │
│                              │                                       │
│                              │ HTTP Requests                         │
│                              │ (JSON + Bearer Token)                 │
│                              ▼                                       │
└──────────────────────────────────────────────────────────────────────┘
                              │
                     Network / Internet
                              │
┌──────────────────────────────────────────────────────────────────────┐
│                      NODEJS BACKEND                                   │
├──────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                Express.js Server                             │   │
│  │                                                              │   │
│  │  ┌────────────────────────────────────────────────────┐     │   │
│  │  │ API Routes                                         │     │   │
│  │  │ ├─ /api/iti                                        │     │   │
│  │  │ ├─ /api/machines                                   │     │   │
│  │  │ ├─ /api/students                                   │     │   │
│  │  │ ├─ /api/maintenance/schedule/today                │     │   │
│  │  │ └─ ... 10+ more routes                             │     │   │
│  │  └────────────────────────────────────────────────────┘     │   │
│  │                      │                                       │   │
│  │                      ▼                                       │   │
│  │  ┌────────────────────────────────────────────────────┐     │   │
│  │  │ Controllers (Business Logic)                       │     │   │
│  │  │ ├─ iti.controller.js                              │     │   │
│  │  │ ├─ machines.controller.js                          │     │   │
│  │  │ └─ ... request handling                            │     │   │
│  │  └────────────────────────────────────────────────────┘     │   │
│  │                      │                                       │   │
│  │                      ▼                                       │   │
│  │  ┌────────────────────────────────────────────────────┐     │   │
│  │  │ Services (Data Processing)                         │     │   │
│  │  │ ├─ maintenance.service.js                          │     │   │
│  │  │ ├─ machines.service.js                             │     │   │
│  │  │ └─ ... data transformation                         │     │   │
│  │  └────────────────────────────────────────────────────┘     │   │
│  │                      │                                       │   │
│  │                      ▼                                       │   │
│  │  ┌────────────────────────────────────────────────────┐     │   │
│  │  │ Repositories (Database Access)                     │     │   │
│  │  │ ├─ iti.repository.js                              │     │   │
│  │  │ ├─ machines.repository.js                          │     │   │
│  │  │ └─ ... Prisma queries                             │     │   │
│  │  └────────────────────────────────────────────────────┘     │   │
│  │                      │                                       │   │
│  └──────────────────────┼───────────────────────────────────────┘   │
│                         │                                             │
└─────────────────────────┼─────────────────────────────────────────────┘
                          │
              Prisma ORM Query Builder
                          │
┌─────────────────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                                │
│                   (Neon Cloud Hosted)                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  Tables:                                                            │
│  ├─ ITI (ITI_ID, Name, City, State, Address, Status, ...)         │
│  ├─ Machines (Machine_ID, ITI_ID, Machine_Name, Type, Status, ...) │
│  ├─ Students (Student_ID, ITI_ID, Name, Batch, Email, ...)        │
│  ├─ Schedule_Logs (S_Log_ID, Machine_ID, Student_ID, Time, ...)   │
│  ├─ Maintenance_Log (ML_ID, Machine_ID, Status, ...)              │
│  ├─ ITI_Workers (Worker_ID, ITI_ID, Name, Role, ...)              │
│  └─ ... 10+ more tables                                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Data Flow - Home Page Example

```
┌─────────────────────────────────────────────────────┐
│          Home.jsx Component Mounts                   │
└─────────────────────────┬───────────────────────────┘
                          │
                          ▼
         ┌────────────────────────────────┐
         │ useEffect Hook Triggered       │
         │ (dependency: [accessToken])    │
         └────────────────┬───────────────┘
                          │
        ┌─────────────────┴──────────────────┐
        │                                    │
        ▼                                    ▼
  ┌──────────────────┐          ┌──────────────────────┐
  │ setLoading(true) │          │ setError(null)       │
  └──────────────────┘          └──────────────────────┘
        │                                    │
        └─────────────┬──────────────────────┘
                      │
                      ▼
         ┌────────────────────────────────┐
         │ Promise.all() - Parallel Calls │
         │ 1. fetchAllITIs()              │
         │ 2. fetchAllMachines()          │
         └────────────┬───────────────────┘
                      │
        ┌─────────────┴──────────────────┐
        │                                │
        ▼                                ▼
   HTTP GET                         HTTP GET
   /api/iti                     /api/machines
        │                                │
        │ Backend Processing             │
        │ ┌────────────────────────────┐ │
        │ │ 1. Route Handler           │ │
        │ │ 2. Controller Logic        │ │
        │ │ 3. Service Processing      │ │
        │ │ 4. Repository Query        │ │
        │ │ 5. Prisma SQL Query        │ │
        │ └────────────────────────────┘ │
        │                                │
        ▼                                ▼
   Response:                        Response:
   [{ITI}, ...]                     [{Machine}, ...]
        │                                │
        └─────────────┬──────────────────┘
                      │
                      ▼
         ┌────────────────────────────────┐
         │ Update State                   │
         │ setStats({                     │
         │   branches: 5,                 │
         │   machines: 45,                │
         │   ...                          │
         │ })                             │
         └────────────┬───────────────────┘
                      │
                      ▼
         ┌────────────────────────────────┐
         │ setLoading(false)              │
         │ setError(null)                 │
         └────────────┬───────────────────┘
                      │
                      ▼
         ┌────────────────────────────────┐
         │ Component Re-renders           │
         │ with New Data                  │
         └────────────┬───────────────────┘
                      │
                      ▼
         ┌────────────────────────────────┐
         │ Display StatCards with:        │
         │ - Real branch count            │
         │ - Real machine count           │
         │ - Loading: false ✓             │
         └────────────────────────────────┘
```

---

## 3. API Request Flow with Authentication

```
┌─────────────────────────────────────────────┐
│  Component Calls API Function               │
│  e.g., fetchAllITIs()                       │
└──────────────────┬──────────────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Retrieve accessToken from      │
    │  Auth Context                   │
    │  const { accessToken } = useAuth()
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Build Request Headers          │
    │  {                              │
    │    "Content-Type": "application/json"
    │    "Authorization": "Bearer <TOKEN>"
    │  }                              │
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Send HTTP Request              │
    │  fetch(url, { headers })        │
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Server Receives Request        │
    │  with Authorization Header      │
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Parse & Validate Token         │
    │  If Valid → Continue            │
    │  If Invalid → Return 401        │
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Process Request & Query DB     │
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Return JSON Response           │
    │  Status 200 + Data              │
    └──────────────┬──────────────────┘
                   │
                   ▼
    ┌─────────────────────────────────┐
    │  Frontend Receives Response      │
    │  Parse JSON                     │
    │  Update State                   │
    │  Re-render Component            │
    └─────────────────────────────────┘
```

---

## 4. State Management Flow

```
┌────────────────────────────────┐
│      Auth Context              │
│                                │
│  State Variables:              │
│  ├─ user                       │
│  ├─ accessToken                │
│  ├─ loading                     │
│  └─ isAuthenticated             │
│                                │
│  Methods:                      │
│  ├─ login(userData, token)     │
│  ├─ logout()                   │
│  └─ get token for API calls    │
└────────┬───────────────────────┘
         │
         │ Provides via Context
         │
    ┌────┴────────────────────────────────┐
    │                                     │
    ▼                                     ▼
┌──────────────┐                  ┌──────────────┐
│  Components  │                  │  useAuth()   │
│              │                  │  Hook        │
│ Can access:  │                  └──────────────┘
│ user         │                       │
│ accessToken  │                       │
│ logout()     │                       │ Returns context
└──────────────┘                       │ values to component
                                       ▼
                            ┌──────────────────┐
                            │ Use token in API │
                            │ calls            │
                            └──────────────────┘
```

---

## 5. Database Query Example - Get ITI with Machines

```
┌──────────────────────────────────────────────────┐
│  Frontend: fetchITIById(51) + fetchAllMachines() │
└──────────────────┬───────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
        ▼                     ▼
   GET /api/iti/51      GET /api/machines?itiId=51
        │                     │
        │ Backend Router      │ Backend Router
        │ Matches Route       │ Matches Route
        ▼                     ▼
   itiController      machinesController
   .getById(51)       .getAll({itiId: 51})
        │                     │
        │ Call Service        │ Call Service
        ▼                     ▼
   itiService         machinesService
   .getById(51)       .findByITI(51)
        │                     │
        │ Call Repository     │ Call Repository
        ▼                     ▼
   itiRepository      machinesRepository
   .findUnique()      .findMany()
        │                     │
        │ Prisma Query        │ Prisma Query
        ▼                     ▼
   SELECT * FROM      SELECT * FROM
   ITI WHERE          MACHINES WHERE
   ITI_ID = 51        ITI_ID = 51
        │                     │
        │ Database            │ Database
        │ Returns:            │ Returns:
        │ {                   │ [{
        │   ITI_ID: 51,       │   Machine_ID: 21,
        │   Name: "ANNA",     │   Machine_Name: "Lathe",
        │   City: "Chennai",  │   ITI_ID: 51,
        │   ...               │   Status: "HEALTHY",
        │ }                   │   ...
        │                     │ }]
        ▼                     ▼
   Response 200            Response 200
   JSON Data               JSON Array
        │                     │
        └──────────────────┬──────────────┘
                           │
                           ▼
            ┌─────────────────────────────┐
            │ Frontend Receives Both       │
            │ Responses Simultaneously    │
            │ (Promise.all)               │
            └──────────────┬──────────────┘
                           │
                           ▼
            ┌─────────────────────────────┐
            │ Component Re-renders         │
            │ with ITI + Machines          │
            │ Shows all details            │
            └─────────────────────────────┘
```

---

## 6. Error Handling Flow

```
┌─────────────────────────┐
│  API Call Made          │
└─────────────┬───────────┘
              │
              ▼
      ┌───────────────┐
      │  Try Block    │
      └───┬───────────┘
          │
          ▼
    ┌──────────────┐
    │ Fetch Data   │
    └──┬───────────┘
       │
       ├─ Success (200)
       │     │
       │     ▼
       │  ┌────────────┐
       │  │ setError() │
       │  │ setData()  │
       │  └────────────┘
       │
       └─ Failed (404, 500, etc)
            │
            ▼
         ┌────────────┐
         │ Catch      │
         │ Block      │
         └──┬─────────┘
            │
            ▼
         ┌──────────────────┐
         │ console.error()  │
         │ setError(msg)    │
         │ setData([])      │
         └──┬───────────────┘
            │
            ▼
         ┌──────────────────┐
         │ Finally Block    │
         │ setLoading(false)│
         └──┬───────────────┘
            │
            ▼
         ┌──────────────────┐
         │ Component        │
         │ Re-renders       │
         └──┬───────────────┘
            │
      ┌─────┴──────────┐
      │                │
      ▼                ▼
   ┌────────────┐  ┌─────────────┐
   │ Error UI   │  │ Or Data UI  │
   │ Shows msg  │  │ Shows data  │
   └────────────┘  └─────────────┘
```

---

## 7. Component Lifecycle with Real Data

```
┌────────────────────────────────────────────┐
│  Component: BranchDetailsPage              │
│  URL: /ncv/dashboard/branches/51           │
└────────┬─────────────────────────────────────┘
         │
         ▼
    ┌──────────────────────┐
    │ Component Mounts     │
    │ - Parse URL param: 51│
    │ - Initialize state   │
    │   ├─ iti: null      │
    │   ├─ machines: []   │
    │   ├─ loading: true  │
    │   └─ error: null    │
    └─────────┬────────────┘
              │
              ▼
    ┌──────────────────────┐
    │ useEffect Hook Runs  │
    │ Dependencies: [id]   │
    └─────────┬────────────┘
              │
        ┌─────┴──────────┐
        │                │
        ▼                ▼
   API Call 1:      API Call 2:
   fetchITIById     fetchAllMachines
   (51)             (51)
        │                │
        │ Wait...        │ Wait...
        │                │
        ▼                ▼
   Response:         Response:
   { ITI }           [{ Machine }]
        │                │
        └─────────┬──────┘
                  │
                  ▼
    ┌──────────────────────┐
    │ Update State         │
    │ - iti: {...}        │
    │ - machines: [...]   │
    │ - loading: false    │
    │ - error: null       │
    └─────────┬────────────┘
              │
              ▼
    ┌──────────────────────┐
    │ Component Re-renders │
    │ with Real Data       │
    │                      │
    │ Shows:               │
    │ - ITI Name           │
    │ - Machine List       │
    │ - Status Badges      │
    │ - Activity Log       │
    └──────────────────────┘
```

---

## 8. Real-Time Auto-Refresh Flow (Machine Monitoring)

```
┌──────────────────────────────────┐
│  Component Mounts                │
│  Start Auto-Refresh Timer        │
│  setInterval(fetchData, 10000)   │
└─────────────┬────────────────────┘
              │
        ┌─────┴─────────┐
        │               │
        ▼               ▼
   Initial       Every 10 seconds
   Load          thereafter
        │               │
        ├───────┬───────┤
        │       │       │
        ▼       ▼       ▼
     Fetch  Fetch   Fetch
     Data   Data    Data
        │       │       │
        ├───────┼───────┤
        │       │       │
        ▼       ▼       ▼
   Update  Update  Update
   State   State   State
        │       │       │
        ├───────┼───────┤
        │       │       │
        ▼       ▼       ▼
    Render  Render  Render
    Table   Table   Table
        │       │       │
        └───┬───┴───┬───┘
            │       │
            │       ▼
            │   (10 sec passes)
            │       │
            └───────┤
                    │
                   (repeats...)
                    │
                    ▼
            Component Unmounts
            → clearInterval()
            → Cleanup
```

---

## Summary

These diagrams show:

1. **Overall System** - How frontend, backend, and database connect
2. **Component Flow** - How data moves through a component lifecycle
3. **API Requests** - How authentication works with every request
4. **State Management** - How auth context provides data to components
5. **Database Queries** - How requests translate to database operations
6. **Error Handling** - What happens when things go wrong
7. **Component Lifecycle** - The complete flow from mount to render
8. **Auto-Refresh** - How real-time updates work

All of these are now implemented in the integrated frontend-backend system!
