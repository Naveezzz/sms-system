'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import AddBranchServiceRequest from '@/components/screen/AddBranchServiceRequest';
import ViewBranchRequests from '@/components/screen/ViewBranchRequests';
import BranchDashboardHome from '@/components/screen/BranchDashboardHome';
import EditBranchServiceRequest from '@/components/screen/EditBranchServiceRequest';
import ViewBranchReport from '@/components/screen/ViewBranchReport'; 

export default function BranchDashboardPage() {
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('');
  const [branchName, setBranchName] = useState('');

  useEffect(() => {
    const handler = (e) => setActiveScreen(e.detail);
    window.addEventListener('changeScreen', handler);
    return () => window.removeEventListener('changeScreen', handler);
  }, []);

  useEffect(() => {
    setUsername(localStorage.getItem('username') || '');
    setRole(localStorage.getItem('role') || '');
    setBranchName(localStorage.getItem('branch_name') || '');
  }, []);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'create-request':
        return <AddBranchServiceRequest />;
      case 'view-request':
        return <ViewBranchRequests />;
      case 'modify-request':
        return <EditBranchServiceRequest mode="modify" />;
      case 'report':
        return <ViewBranchReport />;
      default:
        return <BranchDashboardHome />;
    }
  };

  return <DashboardLayout userType="branch">{renderScreen()}</DashboardLayout>;
}
