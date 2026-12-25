"use client";
import { LogOut, User, Sun, Moon } from "lucide-react";

export default function Header({ onLogout, darkMode, setDarkMode }) {
  return (
   <header className="bg-gray-100 dark:bg-gray-800 shadow-sm border-b border-gray-300 dark:border-gray-700">

      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Security Scans</h1>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <div className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300">
            <User className="w-4 h-4" />
            <span>Admin User</span>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
