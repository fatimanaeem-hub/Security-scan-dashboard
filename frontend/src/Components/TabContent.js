import React from "react";
import ScanOverview from './ScanOverview';
import DNSRecords from './DNSRecords';
import Subdomains from './Subdomains';
import SSLCertificates from './SSLCertificates';
import WebServices from './WebServices';
import NmapResults from './NmapResults';
import Vulnerabilities from './Vulnerabilities';

function TabContent({ selectedTab, collection }) {
  return (
    <div className="flex-1 p-6">
      {selectedTab === '🛡️ Scan Overview' && <ScanOverview />}
      {selectedTab === '📄 DNS Records' && <DNSRecords collection={collection} />}
      {selectedTab === '🌐 Subdomains' && <Subdomains collection={collection} />}
      {selectedTab === '🔐 SSL Certificates' && <SSLCertificates collection={collection} />}
      {selectedTab === '⚙️ Web Services' && <WebServices collection={collection} />}
      {selectedTab === '🔍 Nmap Results' && <NmapResults collection={collection} />}
      {selectedTab === '⚠️ Vulnerabilities' && <Vulnerabilities collection={collection} />}

      {/* Fallback for unknown tabs */}
      {![
        '🛡️ Scan Overview',
        '📄 DNS Records',
        '🌐 Subdomains',
        '🔐 SSL Certificates',
        '⚙️ Web Services',
        '🔍 Nmap Results',
        '⚠️ Vulnerabilities',
      ].includes(selectedTab) && (
        <>
          <h1 className="text-2xl font-bold text-blue-700">{selectedTab}</h1>
          <p className="mt-4 text-gray-500">
            This is where content for <strong>{selectedTab}</strong> will go.
          </p>
        </>
      )}
    </div>
  );
}

export default TabContent;
