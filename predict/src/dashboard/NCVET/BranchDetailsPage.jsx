import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  fetchITIById,
  fetchMachinesByITI,
  fetchStudentsByITI,
  fetchMaintenanceWorkersByITI,
  fetchMaintenanceLogsByITI,
} from "../../Services/api";
import { useAuth } from "../../context/useAuth";

export default function BranchDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accessToken } = useAuth();

  const [iti, setIti] = useState(null);
  const [machines, setMachines] = useState([]);
  const [students, setStudents] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const itiId = parseInt(id);

        const [itiData, machinesData, studentsData, workersData, logsData] =
          await Promise.all([
            fetchITIById(itiId),
            fetchMachinesByITI(itiId, accessToken),
            fetchStudentsByITI(itiId),
            accessToken
              ? fetchMaintenanceWorkersByITI(itiId, accessToken)
              : Promise.resolve([]),
            accessToken
              ? fetchMaintenanceLogsByITI(itiId, accessToken)
              : Promise.resolve([]),
          ]);

        setIti(itiData);
        setMachines(
          Array.isArray(machinesData) ? machinesData : machinesData?.data || []
        );
        setStudents(
          Array.isArray(studentsData) ? studentsData : studentsData?.data || []
        );
        setWorkers(
          Array.isArray(workersData) ? workersData : workersData?.data || []
        );
        setMaintenanceLogs(
          Array.isArray(logsData) ? logsData : logsData?.data || []
        );
        setError(null);
      } catch (err) {
        console.error("Error loading branch details:", err);
        setError("Failed to load branch details");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, accessToken]);

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm">
        <p className="text-gray-600">Loading branch details...</p>
      </div>
    );
  }

  if (error || !iti) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
          {error || "Branch not found"}
        </div>
      </div>
    );
  }

  const workingMachines = machines.filter((m) => m.Status === "HEALTHY").length;
  const totalMachines = machines.length;

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm">
      <h1 className="text-2xl font-semibold mb-6">
        Branch Details - {iti.Name}
      </h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Machines" value={totalMachines} />
        <StatCard title="Working Machines" value={workingMachines} />
        <StatCard title="ITI Score" value={iti.ITI_score || 0} />
        <StatCard title="Status" value={iti.Status || "Unknown"} />
      </div>

      <div className="flex gap-6 border-b mb-6 text-sm font-medium">
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-2 border-b-2 transition ${
            activeTab === "overview"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("machines")}
          className={`pb-2 border-b-2 transition ${
            activeTab === "machines"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Machines ({machines.length})
        </button>
        <button
          onClick={() => setActiveTab("students")}
          className={`pb-2 border-b-2 transition ${
            activeTab === "students"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Students ({students.length})
        </button>
        <button
          onClick={() => setActiveTab("workers")}
          className={`pb-2 border-b-2 transition ${
            activeTab === "workers"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Maintenance Workers ({workers.length})
        </button>
        <button
          onClick={() => setActiveTab("maintenance")}
          className={`pb-2 border-b-2 transition ${
            activeTab === "maintenance"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Maintenance Logs ({maintenanceLogs.length})
        </button>
      </div>

      <h2 className="text-lg font-semibold mb-4">Branch Information</h2>

      <div className="grid grid-cols-2 gap-6 mb-10 text-sm">
        <div>
          <p className="text-gray-500">Name</p>
          <p className="font-semibold">{iti.Name}</p>
        </div>
        <div>
          <p className="text-gray-500">Location</p>
          <p className="font-semibold">
            {iti.City}, {iti.State}
          </p>
        </div>
        <div>
          <p className="text-gray-500">Address</p>
          <p className="font-semibold">{iti.Address}</p>
        </div>
        <div>
          <p className="text-gray-500">Contact</p>
          <p className="font-semibold">{iti.Contact}</p>
        </div>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "overview" && (
        <>
          <h2 className="text-lg font-semibold mb-4">Overview</h2>
          <div className="bg-gray-50 rounded-lg p-6 mb-10">
            <div className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-gray-500 mb-2">Total Students</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-2">Total Machines</p>
                <p className="text-2xl font-bold">{machines.length}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-2">Maintenance Workers</p>
                <p className="text-2xl font-bold">{workers.length}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-2">Pending Maintenance</p>
                <p className="text-2xl font-bold">
                  {
                    maintenanceLogs.filter((log) => log.Status !== "Solved")
                      .length
                  }
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === "machines" && (
        <>
          <h2 className="text-lg font-semibold mb-4">
            Machines ({machines.length})
          </h2>
          {machines.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
              No machines found for this ITI
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="text-left py-2">Machine ID</th>
                    <th className="text-left py-2">Machine Name</th>
                    <th className="text-left py-2">Type</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {machines.map((machine) => (
                    <tr
                      key={machine.Machine_ID}
                      className="border-b last:border-none"
                    >
                      <td className="py-2">{machine.Machine_ID}</td>
                      <td className="py-2">{machine.Machine_Name}</td>
                      <td className="py-2">{machine.Type}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            machine.Status === "HEALTHY"
                              ? "bg-green-100 text-green-700"
                              : machine.Status === "ALERT"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {machine.Status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeTab === "students" && (
        <>
          <h2 className="text-lg font-semibold mb-4">
            Students ({students.length})
          </h2>
          {students.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
              No students found for this ITI
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="text-left py-2">Student ID</th>
                    <th className="text-left py-2">Name</th>
                    <th className="text-left py-2">Email</th>
                    <th className="text-left py-2">Trade</th>
                    <th className="text-left py-2">Batch</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student.Student_ID}
                      className="border-b last:border-none"
                    >
                      <td className="py-2">{student.Student_ID}</td>
                      <td className="py-2">{student.Name || "N/A"}</td>
                      <td className="py-2">{student.Email}</td>
                      <td className="py-2">{student.Trade_ID}</td>
                      <td className="py-2">{student.Batch || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeTab === "workers" && (
        <>
          <h2 className="text-lg font-semibold mb-4">
            Maintenance Workers ({workers.length})
          </h2>
          {workers.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
              {accessToken
                ? "No maintenance workers found for this ITI"
                : "Login to view maintenance workers"}
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="text-left py-2">Worker ID</th>
                    <th className="text-left py-2">Name</th>
                    <th className="text-left py-2">Phone</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-left py-2">Solved Cases</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map((worker) => (
                    <tr
                      key={worker.M_Worker_ID}
                      className="border-b last:border-none"
                    >
                      <td className="py-2">{worker.M_Worker_ID}</td>
                      <td className="py-2">{worker.Name}</td>
                      <td className="py-2">{worker.Phone || "N/A"}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            worker.Active_Status
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {worker.Active_Status ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-2">{worker.Solved_cases || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeTab === "maintenance" && (
        <>
          <h2 className="text-lg font-semibold mb-4">
            Maintenance Logs ({maintenanceLogs.length})
          </h2>
          {maintenanceLogs.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
              {accessToken
                ? "No maintenance logs found for this ITI"
                : "Login to view maintenance logs"}
            </div>
          ) : (
            <div className="bg-gray-50 rounded-lg p-4">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="text-left py-2">Log ID</th>
                    <th className="text-left py-2">Machine</th>
                    <th className="text-left py-2">Issue</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-left py-2">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {maintenanceLogs.slice(0, 10).map((log) => (
                    <tr key={log.ML_ID} className="border-b last:border-none">
                      <td className="py-2">{log.ML_ID}</td>
                      <td className="py-2">
                        {log.machine?.Machine_Name ||
                          `Machine ${log.Machine_ID}`}
                      </td>
                      <td className="py-2">{log.Issue_Reported}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            log.Status === "Solved"
                              ? "bg-green-100 text-green-700"
                              : log.Status === "Escalated to TO"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {log.Status}
                        </span>
                      </td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            log.Severity === "CRITICAL"
                              ? "bg-red-100 text-red-700"
                              : log.Severity === "HIGH"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {log.Severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <div className="flex justify-end mt-10">
        <button
          onClick={() => navigate("/ncv/dashboard/reports")}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
        >
          Generate Report →
        </button>
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="border rounded-lg p-4 text-sm">
      <p className="text-gray-500">{title}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
}
