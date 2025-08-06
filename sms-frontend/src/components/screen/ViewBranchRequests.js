'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const ViewBranchRequests = () => {
  const [filters, setFilters] = useState({
    status: '',
    from_date: '',
    to_date: '',
  });

  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const authId = typeof window !== 'undefined' ? localStorage.getItem('auth_id') : null;
  const branchId = typeof window !== 'undefined' ? localStorage.getItem('branch_id') : null;
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : '';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async () => {
    setErrorMsg('');
    setResults([]);

    if (!branchId) {
      setErrorMsg('Branch ID not found. Please login again.');
      return;
    }

    try {
      const res = await axios.get('http://localhost:5000/api/service-request/view', {
        params: {
          branch_id: branchId,
          role,
          ...filters,
        },
      });
      setResults(res.data);
    } catch (err) {
      setErrorMsg("Error fetching data");
      console.error(err);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      status: '',
      from_date: '',
      to_date: '',
    });
    setResults([]);
    setErrorMsg('');
  };

  const handleDownloadExcel = () => {
    const worksheetData = results.map((row, index) => ({
      '#': index + 1,
      'Request Detail': row.request_detail,
      'Response Detail': row.response_detail,
      'Status': row.current_status,
      'Created Date': row.request_date ? new Date(row.request_date).toISOString().split('T')[0] : '',
      'Modified Date': row.modified_date ? new Date(row.modified_date).toISOString().split('T')[0] : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Requests');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'branch-service-requests.xlsx');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4 text-blue-700">View My Service Requests</h2>

      {errorMsg && <p className="text-red-600 font-medium mb-4">{errorMsg}</p>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block mb-1 font-medium text-black">Status</label>
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded-xl text-black"
          >
            <option value="">--Select Status--</option>
            <option value="Open">Open</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Closed">Closed</option>
            <option value="On Hold">On Hold</option>
            <option value="Reopen">Reopen</option>
            <option value="Additional Details">Additional Details</option>
            <option value="Cancel">Cancel</option>
          </select>
        </div>

        <div>
          <label className="block mb-1 font-medium text-black">From Date</label>
          <input
            type="date"
            name="from_date"
            value={filters.from_date}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded-xl text-black"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium text-black">To Date</label>
          <input
            type="date"
            name="to_date"
            value={filters.to_date}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded-xl text-black"
          />
        </div>
      </div>

      <div className="flex gap-4 mb-4">
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition"
        >
          Search
        </button>
        <button
          onClick={handleClearFilters}
          className="bg-gray-500 text-white px-6 py-2 rounded-xl hover:bg-gray-600 transition"
        >
          Clear Filters
        </button>
        {results.length > 0 && (
          <button
            onClick={handleDownloadExcel}
            className="bg-green-600 text-white px-6 py-2 rounded-xl hover:bg-green-700 transition"
          >
            Download Excel
          </button>
        )}
      </div>

      <div className="mt-6 border rounded-xl overflow-hidden">
  {results.length === 0 ? (
    <p className="text-center text-gray-500 font-medium p-4">There is no data found</p>
  ) : (
    <div className="overflow-x-auto">
      <div className="max-h-[400px] overflow-y-auto">
        <table className="min-w-full bg-white text-sm border-separate border-spacing-0">
          <thead className="sticky top-0 bg-blue-600 text-white z-10">
            <tr>
              <th className="px-4 py-2 border-b">Created Date</th>
              <th className="px-4 py-2 border-b">Modified Date</th>
              <th className="px-4 py-2 border-b">Response Detail</th>
              <th className="px-4 py-2 border-b">Request Detail</th>
              <th className="px-4 py-2 border-b">Status</th>
            </tr>
          </thead>
          <tbody className="text-black">
            {results.map((row, index) => (
              <tr key={index} className="border-t hover:bg-gray-50">
                <td className="px-4 py-2">
                  {row.request_date ? new Date(row.request_date).toISOString().split('T')[0] : '-'}
                </td>
                <td className="px-4 py-2">
                  {row.modified_date ? new Date(row.modified_date).toISOString().split('T')[0] : '-'}
                </td>
                <td className="px-4 py-2">{row.response_detail}</td>
                <td className="px-4 py-2">{row.request_detail}</td>
                <td className="px-4 py-2">{row.current_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )}
</div>
    </div>
  );
};

export default ViewBranchRequests;
