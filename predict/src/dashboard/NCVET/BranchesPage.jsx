import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchAllITIs } from "../../Services/api";
import { useAuth } from "../../context/useAuth";

const statusColor = {
  active: "bg-green-100 text-green-600",
  critical: "bg-red-100 text-red-600",
  maintenance: "bg-yellow-100 text-yellow-600",
  alert: "bg-orange-100 text-orange-600",
};

export default function BranchesPage() {
  const { accessToken } = useAuth();
  const [itis, setItis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadITIs = async () => {
      try {
        setLoading(true);
        const data = await fetchAllITIs();
        setItis(Array.isArray(data) ? data : data?.data || []);
        setError(null);
      } catch (err) {
        console.error("Error loading ITIs:", err);
        setError("Failed to load ITI data");
      } finally {
        setLoading(false);
      }
    };

    loadITIs();
  }, [accessToken]);

  if (loading) {
    return (
      <div className="bg-[#f6f9fc] min-h-screen p-4 flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading ITI data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#f6f9fc] min-h-screen p-4">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f6f9fc] min-h-screen p-4">
      <h1 className="text-xl font-semibold mb-6">
        Available ITIs ({itis.length}) :
      </h1>

      <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-200 mb-6">
        <div className="flex items-center gap-6 text-sm text-gray-600">
          <span>Sort by : Location</span>
          <span className="px-4 py-1 rounded bg-blue-100 text-blue-600 cursor-pointer">
            All
          </span>
          <span className="cursor-pointer">Active</span>
          <span className="cursor-pointer">Maintenance</span>
          <span className="cursor-pointer">Critical</span>
        </div>
        <div className="text-sm text-gray-500">Showing {itis.length} ITIs</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {itis.map((iti) => {
          const status = iti.Status?.toLowerCase() || "active";
          const statusKey =
            status === "active"
              ? "active"
              : status === "critical"
              ? "critical"
              : status === "maintenance"
              ? "maintenance"
              : "alert";

          return (
            <div
              key={iti.ITI_ID}
              className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
            >
              <div className="flex justify-between items-start mb-2">
                <h2 className="font-semibold text-sm">{iti.Name}</h2>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${statusColor[statusKey]}`}
                >
                  ● {iti.Status || "Unknown"}
                </span>
              </div>

              <p className="text-xs text-blue-500 mb-4">
                {iti.Address || `${iti.City}, ${iti.State}`}
              </p>

              <div className="grid grid-cols-2 gap-y-3 text-xs mb-5">
                <div>
                  <p className="text-gray-500">Contact</p>
                  <p className="font-semibold">{iti.Contact || "-"}</p>
                </div>
                <div>
                  <p className="text-gray-500">ITI Score</p>
                  <p className="font-semibold">{iti.ITI_score || "0"}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 text-center">
                <Link
                  to={`/ncv/dashboard/branches/${iti.ITI_ID}`}
                  className="text-sm text-blue-600 font-medium hover:underline"
                >
                  View Full Details »
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {itis.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No ITIs found</p>
        </div>
      )}
    </div>
  );
}
