'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';

const BranchReport = () => {
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [requests, setRequests] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const branch_id = localStorage.getItem('branch_id');

  const fetchRequests = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/service-request/view?branch_id=${branch_id}`);
      const data = await res.json();
      const filtered =
        statusFilter === 'All Status'
          ? data
          : data.filter((r) => r.current_status === statusFilter);
      setRequests(filtered);
      setHasSearched(true);
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  const exportExcel = () => {
    if (requests.length === 0) {
      alert('No data available to export.');
      return;
    }

    const worksheetData = requests.map((r) => ({
      Status: r.current_status,
      Date: new Date(r.request_date).toLocaleDateString(),
      'Request Detail': r.request_detail,
      'Response Detail': r.response_detail,
      Category: r.category_details,
      'Sub Category': r.sub_category_details,
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Branch_Request_Report');
    XLSX.writeFile(workbook, 'Branch_Request_Report.xlsx');
  };

  return (
    <div className="p-6 text-black">
      <h2 className="text-2xl font-bold text-blue-700 mb-4">Branch Service Request Report</h2>

      <div className="mb-4">
        <label className="mr-2 font-medium">Filter by Status:</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-30 border px-3 py-2 rounded-xl text-black"
        >
          <option>All Status</option>
          <option>Open</option>
          <option>In-Progress</option>
          <option>Closed</option>
          <option>On Hold</option>
          <option>Additional Details</option>
          <option>Cancel</option>
        </select>
      </div>

      <div className="flex gap-4 mb-6">
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={fetchRequests}
        >
          Search
        </button>
        {requests.length > 0 && (
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            onClick={exportExcel}
          >
            Export to Excel
          </button>
        )}
      </div>

      {hasSearched && (
        <>
          {requests.length > 0 ? (
            <div className="overflow-y-auto max-h-[70vh] border rounded">
              <table className="w-full text-sm border border-collapse bg-white">
                <thead className="bg-blue-600 sticky top-0 z-10 text-white">
                  <tr>
                    <th className="border p-2">Status</th>
                    <th className="border p-2">Date</th>
                    <th className="border p-2">Request Detail</th>
                    <th className="border p-2">Response Detail</th>
                    <th className="border p-2">Category</th>
                    <th className="border p-2">Sub Category</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r, i) => (
                    <tr
                      key={i}
                      className={`border-t ${r.current_status === 'Open' &&
                        new Date() - new Date(r.request_date) > 9 * 24 * 60 * 60 * 1000
                        ? 'bg-red-300'
                        : ''}`}
                    >
                      <td className="border p-2">{r.current_status}</td>
                      <td className="border p-2">{new Date(r.request_date).toLocaleDateString()}</td>
                      <td className="border p-2">{r.request_detail}</td>
                      <td className="border p-2">{r.response_detail || '-'}</td>
                      <td className="border p-2">{r.category_details}</td>
                      <td className="border p-2">{r.sub_category_details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 font-medium">No requests found.</p>
          )}
        </>
      )}
    </div>
  );
};

export default BranchReport;
