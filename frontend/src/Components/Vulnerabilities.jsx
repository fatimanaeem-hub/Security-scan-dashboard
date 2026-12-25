"use client";

import React, { useEffect, useState } from "react";
import api from "../api";
import {
  AlertTriangle, Shield, Bug, Zap, Info
} from "lucide-react";

export default function Vulnerabilities({ collection }) {
  const [vulnerabilities, setVulnerabilities] = useState([]);

  useEffect(() => {
    if (!collection) return;

    api
      .get(`/api/scans/${collection}/Vulnerabilities`)
      .then((res) => {
        const parsed = [];

        res.data.forEach((entry) => {
          const domain = entry.key;
          Object.keys(entry).forEach((k) => {
            if (!isNaN(k)) {
              parsed.push({
                ...entry[k],
                domain,
              });
            }
          });
        });

        setVulnerabilities(parsed);
      })
      .catch((err) => {
        console.error("Failed to fetch vulnerabilities", err);
      });
  }, [collection]);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "info":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case "critical":
        return <Zap className="w-5 h-5 mr-1" />;
      case "high":
        return <AlertTriangle className="w-5 h-5 mr-1" />;
      case "medium":
        return <Bug className="w-5 h-5 mr-1" />;
      case "low":
        return <Shield className="w-5 h-5 mr-1" />;
      case "info":
        return <Info className="w-5 h-5 mr-1" />;
      default:
        return <Bug className="w-5 h-5 mr-1" />;
    }
  };

  const severityCounts = {
    critical: vulnerabilities.filter((v) => v.severity === "critical").length,
    high: vulnerabilities.filter((v) => v.severity === "high").length,
    medium: vulnerabilities.filter((v) => v.severity === "medium").length,
    low: vulnerabilities.filter((v) => v.severity === "low").length,
    info: vulnerabilities.filter((v) => v.severity === "info").length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">🛡️ Vulnerabilities</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <AlertTriangle className="w-5 h-5" />
          <span>{vulnerabilities.length} vulnerabilities found</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
        {Object.entries(severityCounts).map(([severity, count]) => (
          <div
            key={severity}
            className={`bg-white rounded-lg shadow-sm border ${getSeverityColor(
              severity
            )} p-6 flex items-center`}
          >
            {getSeverityIcon(severity)}
            <div>
              <h3 className="text-lg font-medium capitalize">{severity}</h3>
              <p className="text-3xl font-bold">{count}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white border border-gray-200 rounded-lg shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 font-medium text-gray-500">Template</th>
              <th className="px-6 py-3 font-medium text-gray-500">Severity</th>
              <th className="px-6 py-3 font-medium text-gray-500">Type</th>
              <th className="px-6 py-3 font-medium text-gray-500">URL</th>
              <th className="px-6 py-3 font-medium text-gray-500">Domain</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vulnerabilities.map((v, i) => (
              <tr key={i} className="hover:bg-gray-50">
                <td className="px-6 py-2 font-medium text-gray-900">{v.template}</td>
                <td className="px-6 py-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getSeverityColor(v.severity)}`}>
                    {getSeverityIcon(v.severity)}
                    {(v.severity || "unknown").toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-2 text-gray-900">{v.type}</td>
                <td className="px-6 py-2 text-blue-700 underline break-all">{v.url}</td>
                <td className="px-6 py-2 text-gray-900">{v.domain}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
