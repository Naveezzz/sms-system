'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

const DashboardLayout = ({ children, userType }) => {
  const [username, setUsername] = useState('');
  const [authType, setAuthType] = useState('');
  const [active, setActive] = useState('dashboard');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUsername(sessionStorage.getItem('username') || '');
      setAuthType(sessionStorage.getItem('authType') || '');
    }

    const handler = (e) => setActive(e.detail);
    window.addEventListener('changeScreen', handler);
    return () => window.removeEventListener('changeScreen', handler);
  }, []);

  const changeScreen = (screen) => {
    setActive(screen);
    window.dispatchEvent(new CustomEvent('changeScreen', { detail: screen }));
  };

  const handleLogoutConfirm = () => {
    sessionStorage.clear();
    router.push('/');
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-blue-800 text-white px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <img src="/logo.png" className="h-10 w-10 rounded-full" alt="Logo" />
          <h1 className="text-xl font-bold">Service Request Management System</h1>
        </div>
        {username && (
          <p className="text-sm font-medium">Welcome, {username}</p>
        )}
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-100 p-4 border-r flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="mb-6 text-center">
              <img
                src="/profile.png"
                alt="Profile"
                className="w-20 h-20 rounded-full mx-auto shadow"
              />
              {username && (
                <h3 className="font-semibold mt-2 text-blue-800">{username}</h3>
              )}
              {authType && (
                <p className="text-sm text-gray-600 italic">
                  Role: {authType}
                </p>
              )}
            </div>

            <nav className="space-y-3">
              <SidebarButton
                label="Dashboard"
                isActive={active === 'dashboard'}
                onClick={() => changeScreen('dashboard')}
              />

              {userType === 'admin' && (
                <>
                  <SidebarButton
                    label="Create Branch"
                    isActive={active === 'add-branch'}
                    onClick={() => changeScreen('add-branch')}
                  />
                  <SidebarButton
                    label="Create Department"
                    isActive={active === 'create-department'}
                    onClick={() => changeScreen('create-department')}
                  />

                  {/*<SidebarButton
                    label="Create Branch Person"
                    isActive={active === 'create-branch-person'}
                    onClick={() => changeScreen('create-branch-person')}
                  />*/}

                  <SidebarButton
                    label="Category / Sub-Category"
                    isActive={active === 'category'}
                    onClick={() => changeScreen('category')}
                  />
                </>
              )}

              <div className="space-y-1 mt-4">
                <p className="font-medium text-blue-700">Service Request</p>
                <div className="ml-2 space-y-1">
                  <SidebarButton
                    label="Create Request"
                    isActive={active === 'create-request'}
                    onClick={() => changeScreen('create-request')}
                  />
                  <SidebarButton
                    label="Modify Request"
                    isActive={active === 'modify-request'}
                    onClick={() => changeScreen('modify-request')}
                  />
                  <SidebarButton
                    label="View Request"
                    isActive={active === 'view-request'}
                    onClick={() => changeScreen('view-request')}
                  />
                  <SidebarButton
                    label="Report"
                    isActive={active === 'report'}
                    onClick={() => changeScreen('report')}
                  />
                </div>
              </div>
            </nav>
          </div>

          {/* Logout Button */}
          <div className="mt-6">
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 bg-gray-200 overflow-y-auto transition-all duration-500">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-blue-800 text-white py-3 text-center text-sm">
        © 2025 Service Request System. All rights reserved.
      </footer>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-lg shadow-lg p-6 w-80 text-center">
            <h2 className="text-lg font-semibold mb-4">Confirm Logout</h2>
            <p className="mb-6 text-gray-700">Are you sure you want to logout?</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleLogoutConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sidebar button component
const SidebarButton = ({ label, onClick, isActive }) => (
  <button
    onClick={onClick}
    className={`block w-full text-left px-3 py-2 rounded-lg transition-all duration-200 ${
      isActive
        ? 'bg-blue-200 text-blue-900 font-semibold'
        : 'hover:bg-blue-100 text-blue-700'
    }`}
  >
    {label}
  </button>
);

export default DashboardLayout;
