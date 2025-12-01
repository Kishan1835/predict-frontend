/**
 * API Service Layer
 * Handles all backend communication for the frontend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// ============================================
// HELPER: Create request headers with token
// ============================================
const getHeaders = (accessToken) => {
    const headers = {
        "Content-Type": "application/json",
    };
    if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return headers;
};

// ============================================
// ITI ENDPOINTS
// ============================================
export const fetchAllITIs = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/itis`);
        if (!response.ok) throw new Error(`Failed to fetch ITIs: ${response.statusText}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching ITIs:", error);
        throw error;
    }
};

export const fetchITIById = async (itiId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/itis/${itiId}`);
        if (!response.ok) throw new Error(`Failed to fetch ITI ${itiId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching ITI ${itiId}:`, error);
        throw error;
    }
};

// ============================================
// STUDENTS ENDPOINTS
// ============================================
export const loginStudent = async (email, password) => {
    try {
        const response = await fetch(`${API_BASE_URL}/students/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });
        if (!response.ok) throw new Error(`Login failed: ${response.statusText}`);
        return await response.json();
    } catch (error) {
        console.error("Login error:", error);
        throw error;
    }
};

export const fetchStudentById = async (studentId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/students/${studentId}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch student ${studentId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching student ${studentId}:`, error);
        throw error;
    }
};

export const fetchStudentMachines = async (studentId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/students/${studentId}/machines`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch machines for student ${studentId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching machines for student ${studentId}:`, error);
        throw error;
    }
};

export const fetchStudentsByITI = async (itiId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/students/iti/${itiId}`);
        if (!response.ok) throw new Error(`Failed to fetch students for ITI ${itiId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching students for ITI ${itiId}:`, error);
        throw error;
    }
};

// ============================================
// MACHINES ENDPOINTS
// ============================================
export const fetchAllMachines = async (itiId, accessToken) => {
    try {
        const url = itiId ? `${API_BASE_URL}/machines?itiId=${itiId}` : `${API_BASE_URL}/machines`;
        const response = await fetch(url, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch machines`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching machines:", error);
        throw error;
    }
};

export const fetchMachineById = async (machineId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/machines/${machineId}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch machine ${machineId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching machine ${machineId}:`, error);
        throw error;
    }
};

export const fetchMachinesByITI = async (itiId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/machines/iti/${itiId}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch machines for ITI ${itiId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching machines for ITI ${itiId}:`, error);
        throw error;
    }
};

// ============================================
// MAINTENANCE SCHEDULE ENDPOINTS
// ============================================
export const fetchTodaySchedule = async (itiId, tradeId, batch, accessToken) => {
    try {
        const params = new URLSearchParams();
        if (itiId) params.append("itiId", itiId);
        if (tradeId) params.append("tradeId", tradeId);
        if (batch) params.append("batch", batch);

        const response = await fetch(`${API_BASE_URL}/maintenance/schedule/today?${params}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch schedule`);
        const data = await response.json();
        return data.data || data; // API returns { data: [] }
    } catch (error) {
        console.error("Error fetching today's schedule:", error);
        throw error;
    }
};

export const autoScheduleForBatch = async (itiId, tradeId, batch, timeSlotMinutes, workerId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/maintenance/schedule/auto`, {
            method: "POST",
            headers: getHeaders(accessToken),
            body: JSON.stringify({
                itiId,
                tradeId,
                batch,
                timeSlotMinutes: timeSlotMinutes || 60,
                workerId,
            }),
        });
        if (!response.ok) throw new Error(`Failed to create schedule`);
        return await response.json();
    } catch (error) {
        console.error("Error creating schedule:", error);
        throw error;
    }
};

// ============================================
// MAINTENANCE LOG ENDPOINTS
// ============================================
export const fetchMaintenanceLogs = async (itiId, accessToken) => {
    try {
        const url = itiId
            ? `${API_BASE_URL}/maintenance?itiId=${itiId}`
            : `${API_BASE_URL}/maintenance`;
        const response = await fetch(url, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch maintenance logs`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching maintenance logs:", error);
        throw error;
    }
};

export const markMaintenanceAsSolved = async (mlId, actionTaken, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/maintenance/mark-solved`, {
            method: "POST",
            headers: getHeaders(accessToken),
            body: JSON.stringify({ mlId, actionTaken }),
        });
        if (!response.ok) throw new Error(`Failed to mark maintenance as solved`);
        return await response.json();
    } catch (error) {
        console.error("Error marking maintenance as solved:", error);
        throw error;
    }
};

export const fetchMaintenanceLogsByITI = async (itiId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/maintenance/logs/iti/${itiId}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch maintenance logs for ITI ${itiId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching maintenance logs for ITI ${itiId}:`, error);
        throw error;
    }
};

// ============================================
// INVENTORY ENDPOINTS
// ============================================
export const fetchInventory = async (accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/inventory`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch inventory`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching inventory:", error);
        throw error;
    }
};

// ============================================
// WORKERS ENDPOINTS
// ============================================
export const fetchWorkers = async (itiId, accessToken) => {
    try {
        const url = itiId
            ? `${API_BASE_URL}/workers?itiId=${itiId}`
            : `${API_BASE_URL}/workers`;
        const response = await fetch(url, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch workers`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching workers:", error);
        throw error;
    }
};

// ============================================
// MAINTENANCE WORKERS ENDPOINTS
// ============================================
export const fetchMaintenanceWorkers = async (accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/maintenance-workers`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch maintenance workers`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching maintenance workers:", error);
        throw error;
    }
};

export const fetchMaintenanceWorkersByITI = async (itiId, accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/maintenance-workers/iti/${itiId}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch maintenance workers for ITI ${itiId}`);
        return await response.json();
    } catch (error) {
        console.error(`Error fetching maintenance workers for ITI ${itiId}:`, error);
        throw error;
    }
};

// ============================================
// NCVET DASHBOARD AGGREGATE ENDPOINTS
// ============================================
export const fetchNCVETDashboardStats = async (accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/statistics`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch NCVET dashboard statistics`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching NCVET dashboard statistics:", error);
        throw error;
    }
};

export const fetchAllComplaintsAcrossITIs = async (accessToken, limit = 50, offset = 0) => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/dashboard/complaints?limit=${limit}&offset=${offset}`,
            {
                headers: getHeaders(accessToken),
            }
        );
        if (!response.ok) throw new Error(`Failed to fetch complaints across all ITIs`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching complaints across all ITIs:", error);
        throw error;
    }
};

export const fetchAllMachinesAcrossITIs = async (accessToken, limit = 50, offset = 0) => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/dashboard/machines?limit=${limit}&offset=${offset}`,
            {
                headers: getHeaders(accessToken),
            }
        );
        if (!response.ok) throw new Error(`Failed to fetch machines across all ITIs`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching machines across all ITIs:", error);
        throw error;
    }
};

export const fetchComplaintsSummary = async (accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/complaints/summary`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch complaints summary`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching complaints summary:", error);
        throw error;
    }
};

export const fetchRecentComplaints = async (accessToken, days = 7) => {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/complaints/recent?days=${days}`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch recent complaints`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching recent complaints:", error);
        throw error;
    }
};

export const fetchMachineSummary = async (accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/machines/summary`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch machine summary`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching machine summary:", error);
        throw error;
    }
};

export const fetchITIStatsBreakdown = async (accessToken) => {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/iti-breakdown`, {
            headers: getHeaders(accessToken),
        });
        if (!response.ok) throw new Error(`Failed to fetch ITI stats breakdown`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching ITI stats breakdown:", error);
        throw error;
    }
};

// ============================================
// DASHBOARD STATS (Multiple calls aggregated)
// ============================================
export const fetchDashboardStats = async (accessToken) => {
    try {
        const [itis, machines] = await Promise.all([
            fetchAllITIs(),
            fetchAllMachines(null, accessToken),
            // Students endpoint if available
        ]);

        return {
            totalBranches: itis?.length || 0,
            totalMachines: machines?.length || 0,
            totalStudents: 0, // Will need endpoint
            complaints: 0, // Will need endpoint
            technicians: 0, // Will need endpoint
        };
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        throw error;
    }
};
