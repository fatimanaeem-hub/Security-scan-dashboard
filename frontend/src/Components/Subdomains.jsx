"use client";

import React, { useEffect, useState } from "react";
import api from "../api";
import { Network, Shield, AlertTriangle } from "lucide-react";

export default function Subdomains({ collection }) {
  const [subdomains, setSubdomains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!collection) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [subRes, sslRes] = await Promise.all([
          api.get(`/api/scans/${collection}/Subdomains`),
          api.get(`/api/scans/${collection}/SSL_Certificates`)
        ]);

        // Create SSL lookup
        const sslLookup = {};
        sslRes.data.forEach((item) => {
          const key = item.domain || item.key;
          if (key) sslLookup[key.trim().toLowerCase()] = item.ip || "N/A";
        });

        // Build enriched subdomains
        const enriched = subRes.data.map((entry) => {
          const domain = entry.key || entry;
          const key = domain.trim().toLowerCase();
          const ip = sslLookup[key] || "N/A";
          const ssl = sslLookup.hasOwnProperty(key);

          return {
            name: domain,
            ip,
            status: "active",
            ssl,
            lastSeen: "recently"
          };
        });

        setSubdomains(enriched);
      } catch (err) {
        console.error("Error fetching subdomains:", err);
        setSubdomains([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [collection]);

  const getStatusColor = (status) =>
    status === "active"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-800";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Subdomains</h2>
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <Network className="w-4 h-4" />
          <span>{subdomains.length} subdomains found</span>
        </div>
      </div>

      {/* Summary Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Total</h3>
          <p className="text-3xl font-bold text-blue-600">{subdomains.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Active</h3>
          <p className="text-3xl font-bold text-green-600">
            {subdomains.filter((s) => s.status === "active").length}
          </p>
        </div>
         <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-lg font-medium text-gray-900 mb-2">SSL Enabled</h3>
          <p className="text-3xl font-bold text-green-600">
            {subdomains.filter((s) => s.ssl).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No SSL</h3>
          <p className="text-3xl font-bold text-red-600">
            {subdomains.filter((s) => !s.ssl).length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-lg shadow-sm">
        <div className="overflow-x-auto">
          {loading ? (
            <p className="p-4">Loading...</p>
          ) : subdomains.length === 0 ? (
            <p className="p-4">No subdomains found.</p>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subdomain</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SSL</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subdomains.map((sub, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{sub.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{sub.ip}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(sub.status)}`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {sub.ssl ? (
                        <div className="flex items-center text-green-600">
                          <Shield className="w-4 h-4 mr-1" />
                          <span className="text-xs">Enabled</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-red-600">
                          <AlertTriangle className="w-4 h-4 mr-1" />
                          <span className="text-xs">Disabled</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
