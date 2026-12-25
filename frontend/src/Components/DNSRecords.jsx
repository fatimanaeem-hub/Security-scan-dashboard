"use client";

import { useEffect, useState } from "react";
import api from "../api";
import { Globe, Copy } from "lucide-react";

export default function DNSRecords({ collection }) {
  const [aRecords, setARecords] = useState([]);
  const [mxRecords, setMxRecords] = useState([]);
  const [txtRecords, setTxtRecords] = useState([]);
  const [nsRecords, setNsRecords] = useState([]);

  useEffect(() => {
    if (!collection) return;

   api.get(`/api/scans/${collection}/A_Records`)
      .then(res => setARecords(res.data)).catch(console.error);

    api.get(`/api/scans/${collection}/MX_Records`)
      .then(res => setMxRecords(res.data)).catch(console.error);

    api.get(`/api/scans/${collection}/TXT_Records`)
      .then(res => setTxtRecords(res.data)).catch(console.error);

    api.get(`/api/scans/${collection}/NS_Records`)
      .then(res => setNsRecords(res.data)).catch(console.error);
  }, [collection]);

  const copyToClipboard = (text) => navigator.clipboard.writeText(text);

  const renderTable = (type, records) => (
    <div className="mb-10">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">{type} Records</h3>
      <div className="overflow-x-auto bg-white rounded-lg border border-gray-200 shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Value</th>
              <th className="px-6 py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {records.map((record, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="px-6 py-4">{type}</td>
                <td className="px-6 py-4">{record}</td>
                <td className="px-6 py-4">
                  <button onClick={() => copyToClipboard(record)} title="Copy" className="text-gray-400 hover:text-gray-600">
                    <Copy className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={3} className="text-center text-gray-400 px-6 py-4">No records found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">🧬 DNS Records</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Globe className="w-4 h-4" />
          <span>Last updated: just now</span>
        </div>
      </div>

      {/* ✅ Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-gray-200 p-6 rounded-lg text-center shadow-sm hover:shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">A Records</h3>
          <p className="text-3xl font-bold text-blue-600">{aRecords.length}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-lg text-center shadow-sm hover:shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">MX Records</h3>
          <p className="text-3xl font-bold text-green-600">{mxRecords.length}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-lg text-center shadow-sm hover:shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">TXT Records</h3>
          <p className="text-3xl font-bold text-purple-600">{txtRecords.length}</p>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-lg text-center shadow-sm hover:shadow-md">
          <h3 className="text-lg font-semibold text-gray-800 mb-1">NS Records</h3>
          <p className="text-3xl font-bold text-orange-600">{nsRecords.length}</p>
        </div>
      </div>

      {/* ✅ Record Tables */}
      {renderTable("A", aRecords)}
      {renderTable("MX", mxRecords)}
      {renderTable("TXT", txtRecords)}
      {renderTable("NS", nsRecords)}
    </div>
  );
}
