import React, { useState, useEffect } from 'react';
import Sidebar from './Components/Sidebar';
import TabContent from './Components/TabContent';
import Header from './Components/Header';
import LoginPage from './Components/LoginPage';
import api, { setToken } from './api';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedTab, setSelectedTab] = useState('🛡️ Scan Overview');
  const [collections, setCollections] = useState([]);
  const [collection, setCollection] = useState('');

  const [darkMode, setDarkMode] = useState(false);

  // Returns an error message, or null when the login worked
  const handleLogin = async (email, password) => {
    try {
      const login = await api.post('/api/login', { email, password });
      setToken(login.data.token);
      const list = await api.get('/api/collections');
      setCollections(list.data);
      setCollection(list.data[0] || '');
      setIsLoggedIn(true);
      return null;
    } catch (err) {
      return err.response?.data?.error || 'Cannot reach the server';
    }
  };

  const handleLogout = () => {
    setToken(null);
    setIsLoggedIn(false);
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <LoginPage onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
      <Header
        onLogout={handleLogout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
  {/* Collection Selector */}
 <div className="flex items-center space-x-3 bg-white dark:bg-gray-800 p-3 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 w-fit">
  <label htmlFor="collection" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
    📁 Collection:
  </label>
  <select
    id="collection"
    value={collection}
    onChange={(e) => setCollection(e.target.value)}
    className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
  >
    {collections.map((name) => (
      <option key={name} value={name}>{name}</option>
    ))}
  </select>
</div>

  {/* Main Tab Content */}
  <TabContent selectedTab={selectedTab} collection={collection} />
</main>

      </div>
    </div>
  );
}

export default App;
