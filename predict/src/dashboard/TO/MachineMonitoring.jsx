import React, { useEffect, useState } from "react";
import { fetchAllMachines } from "../../Services/api";
import { useAuth } from "../../context/useAuth";

export default function MachineMonitoring() {
  const { user, accessToken } = useAuth();
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔥 Fetch from Database + try InfluxDB for IoT data
  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch from database
      const dbMachines = await fetchAllMachines(user?.ITI_ID, accessToken);
      const machineList = Array.isArray(dbMachines)
        ? dbMachines
        : dbMachines?.data || [];

      // Try to fetch IoT data from InfluxDB and merge
      let enrichedMachines = machineList.map((m) => ({
        ...m,
        machine_id: m.Machine_ID,
        machine_type: m.Type,
        current: "N/A",
        temperature: "N/A",
        vibration: "N/A",
        prediction_label: m.Status,
      }));

      // Optionally fetch InfluxDB data if available
      try {
        const fluxQuery = `from(bucket: "iot_machines")
  |> range(start: -1h)
  |> filter(fn: (r) => r._measurement == "machine_sensors")
  |> filter(fn: (r) => r._field == "current" or r._field == "temperature" or r._field == "vibration_status")
  |> sort(columns: ["_time"], desc: true)
  |> limit(n: 300)`;

        const res = await fetch(
          "https://us-east-1-1.aws.cloud2.influxdata.com/api/v2/query?org=openai",
          {
            method: "POST",
            headers: {
              Authorization:
                "Token 2ad_GwjeafS_FZvseQb_5zTrNJOn8MzuvdBr4NKRHkkcFIAzXScPkoFfoF6fyLkrXzLOEOfgSX2xs_adSKy6Jw==",
              "Content-Type": "application/vnd.flux",
              Accept: "application/csv",
            },
            body: fluxQuery,
          }
        );

        if (res.ok) {
          const text = await res.text();
          const rows = text.trim().split("\n");

          if (rows.length > 1) {
            const headers = rows[0].split(",");
            const machineMap = {};

            for (let i = 1; i < rows.length; i++) {
              if (!rows[i].trim()) continue;
              const cols = rows[i].split(",");
              const record = {};

              headers.forEach((header, idx) => {
                record[header.trim()] = cols[idx]?.trim();
              });

              const machineId = record.machineId || record.machine_id;
              const field = record._field;
              const value = record._value;

              if (!machineId) continue;

              if (!machineMap[machineId]) {
                machineMap[machineId] = {
                  machine_id: machineId,
                  machine_type: record.machineType || "Unknown",
                };
              }

              if (field === "current") {
                machineMap[machineId].current = value;
              } else if (field === "temperature") {
                machineMap[machineId].temperature = value;
              } else if (field === "vibration_status") {
                machineMap[machineId].vibration = value;
              }
            }

            // Merge IoT data with database machines
            enrichedMachines = enrichedMachines.map((dbMachine) => {
              const iotData = machineMap[dbMachine.Machine_ID];
              return iotData ? { ...dbMachine, ...iotData } : dbMachine;
            });
          }
        }
      } catch (iotError) {
        console.warn(
          "Could not fetch InfluxDB data, using database only:",
          iotError
        );
      }

      setMachines(enrichedMachines);
      setError(null);
    } catch (err) {
      console.error("Fetch Error:", err);
      setError("Failed to load machine data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // refresh every 10 sec
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, accessToken]);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-semibold mb-6">Machine Monitoring</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-6">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow p-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b text-gray-600 font-medium">
              <th className="py-3 px-4">Machine ID</th>
              <th className="py-3 px-4">Machine Name</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Temp</th>
              <th className="py-3 px-4">Vibration</th>
              <th className="py-3 px-4">Current (A)</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="py-6 text-center text-gray-500">
                  Loading machine data...
                </td>
              </tr>
            ) : machines.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-6 text-center text-gray-500">
                  No machines found
                </td>
              </tr>
            ) : (
              machines.map((m, index) => {
                const statusLower = (
                  m.prediction_label ||
                  m.Status ||
                  "unknown"
                ).toLowerCase();

                let statusColor = "bg-gray-200 text-gray-700"; // default
                if (statusLower === "good" || statusLower === "healthy") {
                  statusColor = "bg-green-200 text-green-700";
                } else if (
                  statusLower === "alert" ||
                  statusLower === "warning"
                ) {
                  statusColor = "bg-orange-200 text-orange-700";
                } else if (
                  statusLower === "critical" ||
                  statusLower === "danger"
                ) {
                  statusColor = "bg-red-200 text-red-700";
                }

                return (
                  <tr
                    key={index}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="py-3 px-4">{m.Machine_ID}</td>
                    <td className="py-3 px-4">{m.Machine_Name}</td>
                    <td className="py-3 px-4">{m.Type}</td>
                    <td className="py-3 px-4">{m.temperature}°C</td>
                    <td className="py-3 px-4">{m.vibration}</td>
                    <td className="py-3 px-4">{m.current}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-semibold ${statusColor}`}
                      >
                        {m.prediction_label || m.Status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {!loading && machines.length > 0 && (
        <div className="mt-4 text-xs text-gray-500">
          <p>Last updated: {new Date().toLocaleTimeString()}</p>
          <p>Auto-refreshing every 10 seconds</p>
        </div>
      )}
    </div>
  );
}
