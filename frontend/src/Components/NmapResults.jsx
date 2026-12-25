"use client";

import { useEffect, useState } from "react";
import api from "../api";
import { Search } from "lucide-react";

// 🔧 Simplify hostnames like ec2-192-0-2-10.region.compute.example.com ➜ 192.0.2.10
const simplifyHostname = (hostname) => {
  if (!hostname) return "Unknown";
  if (hostname.startsWith("ec2-")) {
    return hostname
      .replace("ec2-", "")
      .split(".")[0]
      .split("-")
      .join(".");
  }
  return hostname.split(".")[0];
};

export default function NmapResults({ collection }) {
  const [nmapData, setNmapData] = useState([]);

  useEffect(() => {
    if (!collection) return;

    api
      .get(`/api/scans/${collection}/Nmap_Results`)
      .then((res) => {
        setNmapData(res.data);
      })
      .catch((err) => {
        console.error("Failed to fetch Nmap data", err);
      });
  }, [collection]);

  const totalHosts = nmapData.length;
  const totalPorts = nmapData.reduce((sum, host) => sum + (host.ports?.length || 0), 0);
  const uniquePorts = new Set(
    nmapData.flatMap((host) =>
      host.ports?.map((entry) => entry.split("/")[0]) || []
    )
  ).size;

  return (
    <div className="space-y-6 p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">🧭 Nmap Results</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Search className="w-5 h-5" />
          <span>{totalHosts} hosts scanned</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
       <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-sm text-gray-600 font-semibold">Hosts Scanned</h3>
          <p className="text-3xl font-bold text-green-600">{totalHosts}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-sm text-gray-600 font-semibold">Total Open Ports</h3>
          <p className="text-3xl font-bold text-blue-600">{totalPorts}</p>
        </div>
      <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-sm text-gray-600 font-semibold">Unique Ports</h3>
          <p className="text-3xl font-bold text-purple-600">{uniquePorts}</p>
        </div>
      </div>

      {/* Host Details with Port Table */}
      <div className="space-y-6">
        {nmapData.map((host, idx) => (
          <div
            key={idx}
            className="bg-white border border-gray-200 rounded-lg shadow-sm"
          >
            {/* Host Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {simplifyHostname(host.hostname)}
                </h3>
                <p className="text-sm text-gray-500">Raw Hostname: {host.hostname || "N/A"}</p>
                <p className="text-sm text-gray-500">Host IP/Key: {host.key || "N/A"}</p>
              </div>
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                up
              </span>
            </div>

            {/* Ports Table with Extra Columns */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Port</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Protocol</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Raw Hostname</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Host IP / Key</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {(host.ports || []).map((entry, i) => {
                    const [port, protocol] = entry.split("/");
                    return (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-6 py-4">{port}</td>
                        <td className="px-6 py-4 uppercase">{protocol}</td>
                        <td className="px-6 py-4">{host.hostname || "N/A"}</td>
                        <td className="px-6 py-4">{host.key || "N/A"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
