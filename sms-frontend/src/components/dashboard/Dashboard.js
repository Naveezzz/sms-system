'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '../DashboardLayout';
import AddBranch from '../screen/AddBranch';
import CreateDepartment from '../screen/CreateDepartment';
import Category from '../screen/Category';
import AddServiceRequest from '../screen/AddServiceRequest';
import EditServiceRequest from '../screen/EditServiceRequest';
import ViewServiceRequest from '../screen/ViewServiceRequest';
import Report from '../screen/Report';
import DashboardHome from './DashboardHome';
import axios from 'axios';

const Dashboard = ({ userType }) => {
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [counts, setCounts] = useState({ total: 0, open: 0, in_progress: 0, closed: 0 });
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [filterError, setFilterError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [requestData, setRequestData] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [documentFile, setDocumentFile] = useState(null);
  const [responseDetail, setResponseDetail] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (showModal && requestData && responseDetail === '') {
      setResponseDetail(requestData.response_detail || '');
    }
  }, [showModal]);

  useEffect(() => {
    const handler = (e) => setActiveScreen(e.detail);
    window.addEventListener('changeScreen', handler);
    return () => window.removeEventListener('changeScreen', handler);
  }, []);

  const fetchCounts = async () => {
    const role = sessionStorage.getItem('role') || '';
    const branch_id = sessionStorage.getItem('branch_id') || '';
    try {
      const res = await axios.get('http://localhost:5000/api/service-request/dashboard-counts', {
        params: { role, branch_id },
      });
      setCounts({
        total: +res.data.total || 0,
        open: +res.data.open || 0,
        in_progress: +res.data.in_progress || 0,
        closed: +res.data.closed || 0,
      });
    } catch (err) {
      console.error('Dashboard counts error:', err);
    }
  };

  const fetchBranches = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/service-request/branch');
      setBranches(res.data);
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  useEffect(() => {
    fetchCounts();
    fetchBranches();
    const refreshListener = () => fetchCounts();
    window.addEventListener('refresh-dashboard-counts', refreshListener);
    return () => window.removeEventListener('refresh-dashboard-counts', refreshListener);
  }, []);

  return (
    <DashboardLayout userType={userType}>
      {activeScreen === 'dashboard' && (
        <DashboardHome
          counts={counts}
          branches={branches}
          selectedBranch={selectedBranch}
          setSelectedBranch={setSelectedBranch}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          fromDate={fromDate}
          toDate={toDate}
          setFromDate={setFromDate}
          setToDate={setToDate}
          filteredRequests={filteredRequests}
          setFilteredRequests={setFilteredRequests}
          filterError={filterError}
          setFilterError={setFilterError}
          showModal={showModal}
          setShowModal={setShowModal}
          requestData={requestData}
          setRequestData={setRequestData}
          nextStatus={nextStatus}
          setNextStatus={setNextStatus}
          documentFile={documentFile}
          setDocumentFile={setDocumentFile}
          responseDetail={responseDetail}
          setResponseDetail={setResponseDetail}
          entriesPerPage={entriesPerPage}
          setEntriesPerPage={setEntriesPerPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          fetchCounts={fetchCounts}
        />
      )}
      {activeScreen === 'add-branch' && <AddBranch />}
      {activeScreen === 'create-department' && <CreateDepartment />}
      {activeScreen === 'category' && <Category />}
      {activeScreen === 'create-request' && <AddServiceRequest />}
      {activeScreen === 'modify-request' && <EditServiceRequest />}
      {activeScreen === 'view-request' && <ViewServiceRequest />}
      {activeScreen === 'report' && <Report />}
    </DashboardLayout>
  );
};

export default Dashboard;
