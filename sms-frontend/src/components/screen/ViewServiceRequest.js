'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import FilePreviewModal from './FilePreviewModal';

const ViewServiceRequest = () => {
  const [filters, setFilters] = useState({
    branch_id: '',
    status: '',
    from_date: '',
    to_date: '',
  });

  const [branches, setBranches] = useState([]);
  const [results, setResults] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [fetchError, setFetchError] = useState('');
  const [hasCritical, setHasCritical] = useState(false);

  // For preview modal
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [documentList, setDocumentList] = useState([]);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const branchRes = await axios.get('http://localhost:5000/api/branch');
        setBranches(branchRes.data);
      } catch (err) {
        console.error('Dropdown fetch error:', err);
        setFetchError('Failed to load branch data');
      }
    };
    fetchBranches();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async () => {
    setErrorMsg('');
    setResults([]);
    setHasCritical(false);

    if (!filters.branch_id) {
      setErrorMsg('Please select a branch to continue.');
      return;
    }

    try {
      const res = await axios.get('http://localhost:5000/api/service-request/view', {
        params: filters,
      });
      setResults(res.data);

      const criticalFound = res.data.some(
        (item) => item.is_critical === true || item.is_critical === 'true'
      );
      setHasCritical(criticalFound);
    } catch (err) {
      if (err.response && typeof err.response.data === 'object') {
        const backendMsg =
          typeof err.response.data.message === 'string'
            ? err.response.data.message
            : 'Server responded with an error.';
        setErrorMsg(backendMsg);
      } else {
        setErrorMsg('Unexpected error while fetching results.');
      }
    }
  };

  const handleDownloadExcel = () => {
    const worksheetData = results.map((row, index) => ({
      '#': index + 1,
      'Branch Name': row.branch_name,
      'Request Detail': row.request_detail,
      'Response Detail': row.response_detail,
      'Status': row.current_status,
      'Created Date': row.request_date ? new Date(row.request_date).toISOString().split('T')[0] : '',
      'Modified Date': row.modified_date ? new Date(row.modified_date).toISOString().split('T')[0] : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'ServiceRequests');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(data, 'admin-service-requests.xlsx');
  };

  const handleClearFilters = () => {
    setFilters({
      branch_id: '',
      status: '',
      from_date: '',
      to_date: '',
    });
    setResults([]);
    setHasCritical(false);
    setErrorMsg('');
  };

  const handlePreview = (documentPath) => {
    if (!documentPath) return;
    const files = documentPath.split(',').map(f => f.trim());
    setDocumentList(files);
    setShowPreviewModal(true);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4 text-blue-700">View Service Requests</h2>

      {fetchError && <p className="text-red-600 font-medium mb-4">{fetchError}</p>}
      {errorMsg && <p className="text-red-600 font-medium mb-4">{errorMsg}</p>}
      {hasCritical && (
        <div className="bg-red-100 text-red-800 px-4 py-2 rounded-lg mb-4 border border-red-400 font-semibold">
          ⚠️ Critical request(s) found in the results!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block mb-1 font-medium text-black">Branch Name</label>
          <select
            name="branch_id"
            value={filters.branch_id}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded-xl text-black"
          >
            <option value="">--Select Branch--</option>
            {branches.map((b) => (
              <option key={b.branch_id} value={b.branch_id}>
                {b.branch_name}
              </option>
            ))}
          </select>
        </div>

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
        <div className="overflow-x-auto">
          <div className="max-h-[400px] overflow-y-auto">
            <table className="min-w-full bg-white text-sm border-separate border-spacing-0">
              <thead className="sticky top-0 bg-blue-600 text-white z-10">
                <tr>
                  <th className="px-4 py-2 border-b">Branch Name</th>
                  <th className="px-4 py-2 border-b">Created Date</th>
                  <th className="px-4 py-2 border-b">Modified Date</th>
                  <th className="px-4 py-2 border-b">Response Detail</th>
                  <th className="px-4 py-2 border-b">Request Detail</th>
                  <th className="px-4 py-2 border-b">Status</th>
                  <th className="px-4 py-2 border-b">File</th>
                </tr>
              </thead>
              <tbody className="text-black">
                {results.map((row, index) => (
                  <tr key={index} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2">{row.branch_name}</td>
                    <td className="px-4 py-2">
                      {row.request_date ? new Date(row.request_date).toISOString().split('T')[0] : '-'}
                    </td>
                    <td className="px-4 py-2">
                      {row.modified_date ? new Date(row.modified_date).toISOString().split('T')[0] : '-'}
                    </td>
                    <td className="px-4 py-2">{row.response_detail}</td>
                    <td className="px-4 py-2">{row.request_detail}</td>
                    <td className="px-4 py-2">{row.current_status}</td>
                    <td className="px-4 py-2">
                      {row.document_path ? (
                        <button
                          onClick={() => handlePreview(row.document_path)}
                          className="text-blue-600 underline hover:text-blue-800"
                        >
                          Preview
                        </button>
                      ) : (
                        <span className="text-gray-500">No file</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <FilePreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        documentPaths={documentList}
      />
    </div>
  );
};

export default ViewServiceRequest;
