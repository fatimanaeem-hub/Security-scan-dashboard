"use client";

import React, { useEffect, useState } from "react";
import api from "../api";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import dayjs from "dayjs";

export default function SSLCertificates({ collection }) {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!collection) return;

      setLoading(true);
      try {
        const res = await api.get(`/api/scans/${collection}/SSL_Certificates`);

        const rawData = res.data;
        const parsed = [];

        for (const cert of rawData) {
  const validTo = cert.notAfter;
  const validFrom = cert.notBefore;
  const daysLeft = dayjs(validTo).diff(dayjs(), "day");
  const status = daysLeft < 0 ? "expired" : daysLeft < 30 ? "expiring" : "valid";

          parsed.push({
            domain: cert.key || "N/A",
            ip: cert.ip || "N/A",
            subject: cert.subject || "N/A",
            issuer: cert.issuer || "N/A",
            validFrom,
            validTo,
            daysLeft,
            status,
            algorithm: cert.algorithm || "N/A",
          });
        }

        setCerts(parsed);
      } catch (err) {
        console.error("Failed to load SSL certificates:", err);
        setCerts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, [collection]);

  const getStatusProps = (status) => {
    switch (status) {
      case "valid":
        return {
          icon: <CheckCircleIcon className="w-5 h-5 text-green-600 mr-1" />,
          className: "bg-green-100 text-green-800 px-2 py-1 rounded inline-flex items-center text-xs font-semibold",
          label: "Active",
        };
      case "expiring":
        return {
          icon: <ClockIcon className="w-5 h-5 text-yellow-500 mr-1" />,
          className: "bg-yellow-100 text-yellow-800 px-2 py-1 rounded inline-flex items-center text-xs font-semibold",
          label: "Expiring Soon",
        };
      case "expired":
        return {
          icon: <ExclamationCircleIcon className="w-5 h-5 text-red-500 mr-1" />,
          className: "bg-red-100 text-red-800 px-2 py-1 rounded inline-flex items-center text-xs font-semibold",
          label: "Expired",
        };
      default:
        return {
          icon: <ExclamationCircleIcon className="w-5 h-5 text-gray-500 mr-1" />,
          className: "bg-gray-100 text-gray-800 px-2 py-1 rounded inline-flex items-center text-xs font-semibold",
          label: "Unknown",
        };
    }
  };

  const total = certs.length;
  const valid = certs.filter((c) => c.status === "valid").length;
  const expiring = certs.filter((c) => c.status === "expiring").length;
  const avgDaysLeft = Math.round(certs.reduce((sum, c) => sum + c.daysLeft, 0) / total || 0);

  return (
    <div className="space-y-6 p-4">
      <h2 className="text-2xl font-bold text-gray-900">🔐 SSL Certificates</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
       <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <p className="text-sm text-gray-600">Certificates Monitored</p>
          <p className="text-3xl font-bold">{total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-3xl font-bold text-green-600">{valid}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <p className="text-sm text-gray-600">Expiring Soon</p>
          <p className="text-3xl font-bold text-yellow-500">{expiring}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 p-6
     hover:shadow-md hover:scale-105 transition duration-200 ease-in-out cursor-pointer">
          <p className="text-sm text-gray-600">Avg Days Left</p>
          <p className="text-3xl font-bold text-blue-600">{avgDaysLeft}</p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-lg border shadow-sm">
        {loading ? (
          <p className="p-4">Loading...</p>
        ) : certs.length === 0 ? (
          <p className="p-4">No certificates found.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Domain</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">IP</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Issuer</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Valid From</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Valid To</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Days Left</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-500 uppercase tracking-wider">Algorithm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {certs.map((cert, i) => {
                const { icon, className, label } = getStatusProps(cert.status);
                return (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{cert.domain}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{cert.ip}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{cert.subject}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{cert.issuer}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{cert.validFrom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{cert.validTo}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">
                      {cert.daysLeft >= 0
                        ? `${cert.daysLeft} days`
                        : `${Math.abs(cert.daysLeft)} days ago`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={className}>{icon}{label}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-700">{cert.algorithm}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
