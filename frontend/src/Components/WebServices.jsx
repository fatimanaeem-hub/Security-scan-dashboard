"use client";

import React, { useEffect, useState } from "react";
import api from "../api";
import {
  Server,
} from "lucide-react";

export default function WebServices({ collection }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  
useEffect(() => {
  if (!collection) return;

  setLoading(true);
  api
    .get(`/api/scans/${collection}/Web_Services`)
    .then((res) => {
      const entries = res.data || [];

      const cleaned = entries.map((item) => {
        const domain = item.key || "N/A";
        const status = item.status || "N/A"; // FIXED
        const title = item.title || "No title"; // FIXED
        const technologies = item.technologies || []; // FIXED

        return {
          domain,
          status,
          title,
          technologies,
        };
      });

      setServices(cleaned);
    })
    .catch((err) => {
      console.error("Failed to load web services:", err);
      setServices([]);
    })
    .finally(() => setLoading(false));
}, [collection]);

  const uniqueTechnologies = Array.from(
    new Set(services.flatMap((s) => s.technologies))
  );

  const uniqueStatusCodes = Array.from(
    new Set(services.map((s) => s.status))
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Web Services</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Server className="w-4 h-4" />
          <span>{services.length} entries found</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6 hover:shadow-md hover:scale-105 transition duration-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">
            Total Web Services
          </h3>
          <p className="text-3xl font-bold text-blue-600">{services.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6 hover:shadow-md hover:scale-105 transition duration-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">
            Unique Status Codes
          </h3>
          <p className="text-3xl font-bold text-green-600">
            {uniqueStatusCodes.length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6 hover:shadow-md hover:scale-105 transition duration-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">
            Technologies Detected
          </h3>
          <p className="text-3xl font-bold text-purple-600">
            {uniqueTechnologies.length}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-lg shadow-sm">
        <div className="overflow-x-auto">
          {loading ? (
            <p className="p-4">Loading...</p>
          ) : services.length === 0 ? (
            <p className="p-4">No web services found.</p>
          ) : (
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">
                    Domain
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">
                    Status Code
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">
                    Technologies
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {services.map((s, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900 font-medium">
                      {s.domain}
                    </td>
                    <td className="px-6 py-4 text-gray-700">{s.status}</td>
                    <td className="px-6 py-4 text-gray-700">{s.title}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {s.technologies.map((tech, i) => (
                          <span
                            key={i}
                            className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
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
