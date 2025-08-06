'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

export default function BranchDashboardHome() {
  const [hydrated, setHydrated] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [branchId, setBranchId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [role, setRole] = useState('');
  const [counts, setCounts] = useState({ total: 0, open: 0, in_progress: 0, closed: 0 });
  const [filters, setFilters] = useState({ status: '', fromDate: '', toDate: '' });
  const [requestData, setRequestData] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [showOnlyCritical, setShowOnlyCritical] = useState(false);
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    setHydrated(true);
    const storedBranchId = localStorage.getItem("branch_id");
    const storedBranchName = localStorage.getItem("branch_name");
    const storedDeptId = localStorage.getItem("department_id");
    const storedRole = localStorage.getItem("role")?.toLowerCase();
    setBranchId(storedBranchId);
    setBranchName(storedBranchName);
    setDepartmentId(storedDeptId);
    setRole(storedRole);

    if (storedBranchId) fetchCounts(storedBranchId, storedRole, storedDeptId);
    const refreshNeeded = localStorage.getItem('needsRefresh');
    if (refreshNeeded === 'true') {
      fetchCounts(storedBranchId, storedRole, storedDeptId);
      localStorage.removeItem('needsRefresh');
    }
  }, []);

  useEffect(() => {
    const handleRefresh = () => {
      if (branchId) {
        fetchCounts(branchId, role, departmentId);
        fetchRequests();
      }
    };

    window.addEventListener('refresh-dashboard', handleRefresh);
    return () => window.removeEventListener('refresh-dashboard', handleRefresh);
  }, [branchId, role, departmentId]);

  const fetchCounts = async (branchId, role, deptId) => {
    try {
      const res = await axios.get('http://localhost:5000/api/service-request/dashboard-counts', {
        params: {
          role: 'branch',
          branch_id: branchId,
          department_id: role === 'branch-non-admin' ? deptId : undefined
        }
      });
      setCounts({
        total: +res.data.total || 0,
        open: +res.data.open || 0,
        in_progress: +res.data.in_progress || 0,
        closed: +res.data.closed || 0,
      });
    } catch (err) {
      console.error("Error fetching counts:", err);
    }
  };

  const fetchRequests = async () => {
    try {
      const isDeptUser = role === 'branch-non-admin';
      const endpoint = isDeptUser
        ? 'http://localhost:5000/api/service-request/view-dept'
        : 'http://localhost:5000/api/service-request/view';

      const res = await axios.get(endpoint, {
        params: {
          role,
          branch_id: branchId,
          department_id: isDeptUser ? departmentId : undefined,
          status: filters.status,
          from_date: filters.fromDate,
          to_date: filters.toDate
        }
      });

      const processed = res.data.map((r) => ({
        ...r,
        is_critical: r.is_critical 
      }));

      setRequestData(processed);
      setShowTable(true);
      setCurrentPage(1);
    } catch (err) {
      console.error("Error fetching request data:", err);
    }
  };

  const handleApplyFilters = () => {
    if (branchId) fetchRequests();
  };

  const handleClearFilters = () => {
    setFilters({ status: '', fromDate: '', toDate: '' });
    setRequestData([]);
    setSearchTerm('');
    setShowTable(false);
    setCurrentPage(1);
  };

  const exportExcel = () => {
    const data = sortedData.map((r, idx) => ({
      'S. No.': idx + 1,
      Category: r.category_details,
      'Sub-Category': r.sub_category_details,
      Status: r.current_status,
      Date: r.request_date ? new Date(r.request_date).toLocaleDateString() : '-'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Requests');
    XLSX.writeFile(wb, 'Branch_Requests_Report.xlsx');
  };

  const handleEditRequest = (request) => {
    alert(`Edit clicked for Request ID: ${request.request_id}`);
  };

  const filteredData = requestData.filter((r) =>
    [r.category_details, r.sub_category_details, r.current_status]
      .join(' ')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  ).filter((r) => (showOnlyCritical ? r.is_critical : true));

  const sortedData = [...filteredData].sort((a, b) => {
    const dateA = new Date(a.request_date);
    const dateB = new Date(b.request_date);
    return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
  });

  const paginatedData = sortedData.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );

  const totalPages = Math.ceil(filteredData.length / entriesPerPage);

  if (!hydrated) return null;

  return (
    <div className="text-black">
      <h2 className="text-xl font-bold mb-4">Branch Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card title="Total Requests" count={counts.total} />
        <Card title="Open Requests" count={counts.open} />
        <Card title="In-Progress" count={counts.in_progress} />
        <Card title="Closed" count={counts.closed} />
      </div>

      <div className="bg-white rounded shadow p-4 mb-6">
        <h3 className="text-lg font-bold mb-3 text-blue-700">Filter Service Requests</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Branch</label>
            <input type="text" value={branchName || ''} readOnly className="w-full border rounded px-3 py-2 bg-gray-100" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="w-full border rounded px-3 py-2">
              <option value="">-- Select Status --</option>
              <option>Open</option>
              <option>In-Progress</option>
              <option>Closed</option>
              <option>On Hold</option>
              <option>Additional Details</option>
              <option>Cancel</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">From Date</label>
            <input type="date" value={filters.fromDate} onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To Date</label>
            <input type="date" value={filters.toDate} onChange={(e) => setFilters({ ...filters, toDate: e.target.value })} className="w-full border rounded px-3 py-2" />
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={handleApplyFilters} className="bg-blue-600 text-white px-4 py-2 rounded">Apply Filters</button>
          <button onClick={handleClearFilters} className="bg-gray-500 text-white px-4 py-2 rounded">Clear Filters</button>
        </div>
      </div>

      {showTable && (
        <div className="bg-white rounded shadow p-4">
          <div className="flex flex-col md:flex-row justify-between items-center mb-3 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <label>Show</label>
              <select value={entriesPerPage} onChange={(e) => setEntriesPerPage(Number(e.target.value))} className="border rounded px-2 py-1">
                {[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <label>entries</label>
            </div>

            <div className="flex gap-2 items-center">
              <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="border rounded px-3 py-2 text-sm" />
              <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm" onClick={exportExcel}>Download Excel</button>
              <button className="bg-yellow-500 text-white px-3 py-2 rounded text-sm" onClick={() => setShowOnlyCritical((prev) => !prev)}>
                {showOnlyCritical ? 'Show All' : 'Show Critical Only'}
              </button>
            </div>
          </div>

          {filteredData.length === 0 ? (
            <p className="text-center text-gray-500">No requests found.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
  <div className="min-w-full border text-sm text-gray-800">
    <table className="min-w-full bg-white border">
      <thead className="bg-blue-100 text-blue-900 uppercase sticky top-0 z-10">
        <tr>
          <th className="p-2 border">S. No.</th>
          <th className="p-2 border">Category</th>
          <th className="p-2 border">Sub-Category</th>
          <th className="p-2 border">Status</th>
          <th
            className="p-2 border cursor-pointer"
            onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
          >
            Date {sortOrder === 'desc' ? '↓' : '↑'}
          </th>
          {role === 'branch-non-admin' && <th className="p-2 border">Action</th>}
        </tr>
      </thead>
    </table>

    <div className="max-h-[400px] overflow-y-auto">
      <table className="min-w-full bg-white border text-sm text-gray-800">
        <tbody>
          {paginatedData.map((r, i) => (
            <tr
              key={i}
              className={`${
                r.is_critical
                  ? 'bg-yellow-200'
                  : r.current_status === 'Open' &&
                    new Date() - new Date(r.request_date) > 9 * 24 * 60 * 60 * 1000
                  ? 'bg-red-300'
                  : 'bg-white'
              } hover:bg-gray-100`}
            >
              <td className="p-2 border">{(currentPage - 1) * entriesPerPage + i + 1}</td>
              <td className="p-2 border">{r.category_details}</td>
              <td className="p-2 border">{r.sub_category_details}</td>
              <td className="p-2 border">
                {r.current_status}
                {r.is_critical && (
                  <span className="ml-2 inline-block bg-yellow-600 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                    Critical
                  </span>
                )}
              </td>
              <td className="p-2 border">
                {r.request_date ? new Date(r.request_date).toLocaleDateString() : '-'}
              </td>
              {role === 'branch-non-admin' && (
                <td className="p-2 border text-center">
                  <button className="text-blue-600 underline hover:text-blue-800" onClick={() => handleEditRequest(r)}>
                    Edit
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
</div>

              <div className="flex justify-between items-center mt-4 text-sm">
                <span className="text-gray-700">
                  Showing {(currentPage - 1) * entriesPerPage + 1} to {Math.min(currentPage * entriesPerPage, filteredData.length)} of {filteredData.length} entries
                </span>
                <div className="space-x-2">
                  <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1} className="bg-gray-200 px-3 py-1 rounded disabled:opacity-50">Prev</button>
                  <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} className="bg-gray-200 px-3 py-1 rounded disabled:opacity-50">Next</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const Card = ({ title, count }) => (
  <div className="bg-blue-600 text-white rounded-xl p-4 text-center">
    <p className="text-3xl font-bold">{count}</p>
    <p>{title}</p>
  </div>
);
