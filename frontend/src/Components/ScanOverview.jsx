"use client";

import React, { useEffect, useState } from "react";
import api from "../api";

function ScanOverview() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api
      .get("/api/summary")
      .then((res) => setSummary(res.data))
      .catch((err) => console.error("Failed to fetch summary:", err));
  }, []);

  if (!summary) return <div className="text-center py-10">Loading summary...</div>;

  const boxClass = "bg-white shadow-md rounded-2xl p-4 w-full md:w-1/3 text-center";

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Scan Overview Summary</h1>

      <div className="flex flex-wrap gap-4 justify-center mb-6">
        <div className={boxClass}>
          <h2 className="text-lg font-semibold">Total Scans</h2>
          <p className="text-3xl font-bold text-blue-600">{summary.totalScans}</p>
        </div>

        <div className={boxClass}>
          <h2 className="text-lg font-semibold">Total Vulnerabilities</h2>
          <p className="text-3xl font-bold text-red-600">{summary.totalVulnerabilities}</p>
        </div>

        <div className={boxClass}>
          <h2 className="text-lg font-semibold">Total DNS Records</h2>
          <p className="text-3xl font-bold text-purple-600">{summary.totalDNSRecords}</p>
        </div>

        <div className={boxClass}>
          <h2 className="text-lg font-semibold">Total Ports</h2>
          <p className="text-3xl font-bold text-green-600">{summary.totalPorts}</p>
        </div>
      </div>
<div className="bg-white rounded-2xl shadow-md p-6 max-w-xl mx-auto">
  <h2 className="text-xl font-semibold mb-4 text-gray-800">Vulnerability Breakdown</h2>
  <table className="w-full text-left">
    <thead>
      <tr className="border-b">
        <th className="pb-2 text-gray-500">Severity</th>
        <th className="pb-2 text-gray-500 text-right">Count</th>
      </tr>
    </thead>
    <tbody>
      {summary.vulnerabilityBreakdown.map((item, index) => {
        let badgeColor =
          item.severity === "critical"
            ? "bg-red-700"
            : item.severity === "high"
            ? "bg-red-500"
            : item.severity === "medium"
            ? "bg-yellow-500"
            : item.severity === "low"
            ? "bg-blue-400"
            : "bg-gray-400"; // info or unknown

        return (
          <tr key={index} className="border-b hover:bg-gray-50">
            <td className="py-2">
              <span
                className={`inline-block px-3 py-1 text-sm rounded-full text-white ${badgeColor}`}
              >
                {item.severity}
              </span>
            </td>
            <td className="py-2 text-right font-semibold">{item.count}</td>
          </tr>
        );
      })}
    </tbody>
  </table>
</div>

    </div>
  );
}

export default ScanOverview;
