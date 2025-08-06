'use client';
import { useEffect, useState } from 'react';

const DashboardLayout = ({ children, userType }) => {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('');
  const [branchName, setBranchName] = useState('');

  useEffect(() => {
    setUsername(localStorage.getItem('username') || '');
    setRole(localStorage.getItem('role') || '');
    setBranchName(localStorage.getItem('branch_name') || '');
  }, []);

  const handleScreenChange = (screen) => {
    const event = new CustomEvent('changeScreen', { detail: screen });
    window.dispatchEvent(event);
  };

  const renderSidebarOptions = () => {
    if (userType === 'branch') {
      return (
        <>
          <button
            onClick={() => handleScreenChange('dashboard')}
            className="text-left w-full py-2 px-4 hover:bg-blue-200 rounded"
          >
            Dashboard
          </button>
          <div className="ml-4 font-semibold mt-2">Service Request</div>
          <button
            onClick={() => handleScreenChange('create-request')}
            className="text-left w-full py-2 px-4 hover:bg-blue-200 rounded"
          >
            Create Request
          </button>
          <button
            onClick={() => handleScreenChange('modify-request')}
            className="text-left w-full py-2 px-4 hover:bg-blue-200 rounded"
          >
            Modify Request
          </button>
          <button
            onClick={() => handleScreenChange('view-request')}
            className="text-left w-full py-2 px-4 hover:bg-blue-200 rounded"
          >
            View Request
          </button>
        </>
      );
    }

    // you can add Admin/Super Admin options here if needed
    return <div className="p-4">Unauthorized</div>;
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-blue-800 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold">Service Request Management System</h1>
        <div>Welcome, <b>{username}</b></div>
      </header>

      {/* Body */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="bg-gray-100 w-64 p-4">
          <div className="flex flex-col items-center mb-6">
            <img
              src="/profile.png"
              alt="Profile"
              className="w-24 h-24 rounded-full mb-2 border"
            />
            <h2 className="font-bold text-blue-700">{username}</h2>
            <p className="italic text-sm">Role: {role}</p>
            <p className="italic text-sm text-center">Branch: {branchName}</p>
          </div>
          <nav className="flex flex-col gap-1">{renderSidebarOptions()}</nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 bg-gray-100 p-6">{children}</main>
      </div>

      {/* Footer */}
      <footer className="bg-blue-800 text-white text-center py-2 text-sm">
        © 2025 Service Request System. All rights reserved.
      </footer>
    </div>
  );
};

export default DashboardLayout;
