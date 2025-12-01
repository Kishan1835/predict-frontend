import React, { useState, useEffect } from "react";
import { fetchTodaySchedule } from "../../Services/api";
import { useAuth } from "../../context/useAuth";

export default function SchedulingPage() {
  const { user, accessToken } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSchedules = async () => {
      try {
        setLoading(true);
        // If user is authenticated, fetch their schedules
        if (user?.ITI_ID) {
          const data = await fetchTodaySchedule(
            user.ITI_ID,
            user.Trade_ID,
            user.Batch,
            accessToken
          );
          setSchedules(Array.isArray(data) ? data : []);
        } else {
          setSchedules([]);
        }
        setError(null);
      } catch (err) {
        console.error("Error loading schedules:", err);
        setError("Failed to load schedule data");
      } finally {
        setLoading(false);
      }
    };

    loadSchedules();
  }, [user, accessToken]);

  return (
    <div className="p-8 w-full">
      {/* Page Title */}
      <h1 className="text-2xl font-semibold mb-6">Today's Schedule</h1>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-6">
          {error}
        </div>
      )}

      {/* Table Container */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        {/* Table */}
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-gray-600 text-sm border-b">
              <th className="py-3">Machine ID</th>
              <th className="py-3">Machine Name</th>
              <th className="py-3">Worker ID</th>
              <th className="py-3">Worker Name</th>
              <th className="py-3">Student ID</th>
              <th className="py-3">Student Name</th>
              <th className="py-3">Duration (mins)</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="py-6 text-center text-gray-500">
                  Loading schedule data...
                </td>
              </tr>
            ) : schedules.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-6 text-center text-gray-500">
                  No schedules for today
                </td>
              </tr>
            ) : (
              schedules.map((item, index) => (
                <tr
                  key={index}
                  className="border-b last:border-none hover:bg-gray-50 text-gray-700 text-sm"
                >
                  <td className="py-4">
                    {item.machine?.Machine_ID || item.Machine_ID || "-"}
                  </td>
                  <td className="py-4">{item.machine?.Machine_Name || "-"}</td>
                  <td className="py-4">
                    {item.worker?.Worker_ID || item.Worker_ID || "-"}
                  </td>
                  <td className="py-4">{item.worker?.Name || "-"}</td>
                  <td className="py-4">
                    {item.student?.Student_ID || item.Student_ID || "-"}
                  </td>
                  <td className="py-4">{item.student?.Name || "-"}</td>
                  <td className="py-4">{item.Time || "-"}</td>
                  <td className="py-4">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        item.Completed_At
                          ? "bg-green-100 text-green-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {item.Completed_At ? "Completed" : "Scheduled"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && schedules.length === 0 && !error && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-700 text-sm">
            💡 No schedules found for today. Create one using the maintenance
            schedule auto-generation feature.
          </p>
        </div>
      )}
    </div>
  );
}
