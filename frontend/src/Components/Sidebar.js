// src/components/Sidebar.js
import React from 'react';

const tabs = [
  '🛡️ Scan Overview',
  '📄 DNS Records',
  '🌐 Subdomains',
  '🔐 SSL Certificates',
  '⚙️ Web Services',
  '🔍 Nmap Results',
  '⚠️ Vulnerabilities'
];

function Sidebar({ selectedTab, setSelectedTab }) {
  return (
    <div className="w-64 bg-gray-100 text-gray-900 min-h-screen p-4 border-r">
      <h2 className="text-xl font-bold mb-6">Dashboard</h2>
      <ul>
        {tabs.map((tab) => (
          <li key={tab}>
            <button
              className={`block w-full text-left px-4 py-2 rounded hover:bg-blue-500 ${
                selectedTab === tab ? 'bg-blue-700 text-white font-semibold' : ''
              }`}
              onClick={() => setSelectedTab(tab)}
            >
              {tab}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Sidebar;
