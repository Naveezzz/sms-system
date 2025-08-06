'use client';
import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';

const Report = () => {
  const [reportType, setReportType] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [branches, setBranches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [requests, setRequests] = useState([]);
  const [showCriticalAlert, setShowCriticalAlert] = useState(false);


  useEffect(() => {
    if (reportType === 'Branch List') fetchBranches();
    else if (reportType === 'Category / Sub-Category') fetchCategories();
    else if (reportType === 'Request' || reportType === 'Critical Request') fetchRequests();

    setShowCriticalAlert(reportType === 'Critical Request');
  }, [reportType, statusFilter]);

  const fetchBranches = async () => {
    const res = await fetch('http://localhost:5000/api/service-request/branch');
    const data = await res.json();
    setBranches(data);
  };

  const fetchCategories = async () => {
    const [catRes, subCatRes] = await Promise.all([
      fetch('http://localhost:5000/api/service-request/category'),
      fetch('http://localhost:5000/api/service-request/sub-category'),
    ]);
    setCategories(await catRes.json());
    setSubCategories(await subCatRes.json());
  };

  const fetchRequests = async () => {
    const res = await fetch('http://localhost:5000/api/service-request/view');
    const data = await res.json();
    const filtered =
      statusFilter === 'All Status'
        ? data
        : data.filter((r) => r.current_status === statusFilter);
    setRequests(filtered);
  };

  const exportExcel = () => {
    if (reportType === '') {
      alert('Please select a report type before exporting.');
      return;
    }

    let worksheetData = [];

    if (reportType === 'Branch List' && branches.length > 0) {
      worksheetData = branches.map((b) => ({
        'Branch Name': b.branch_name,
        'Branch Location': b.branch_address,
      }));
    } else if (reportType === 'Category / Sub-Category' && categories.length > 0) {
      categories.forEach((cat) => {
        const subs = subCategories.filter((s) => s.category_id === cat.category_id);
        if (subs.length === 0) {
          worksheetData.push({ Category: cat.category_name, 'Sub Category': '-' });
        } else {
          subs.forEach((s) =>
            worksheetData.push({
              Category: cat.category_name,
              'Sub Category': s.sub_category_name,
            })
          );
        }
      });
    } else if (
      (reportType === 'Request' || reportType === 'Critical Request') &&
      requests.length > 0
    ) {
      let filteredRequests = requests;

      if (reportType === 'Critical Request') {
        filteredRequests = requests.filter((r) => {
          const isOpen = r.current_status === 'Open';
          const requestDate = new Date(r.request_date);
          const now = new Date();
          const diffInDays = (now - requestDate) / (1000 * 60 * 60 * 24);
          return isOpen && (diffInDays > 9 || r.is_critical === true);
        });

        if (filteredRequests.length === 0) {
          alert('No critical (aged open) requests found.');
          return;
        }
      }

      worksheetData = filteredRequests.map((r) => ({
        Branch: r.branch_name,
        Status: r.current_status,
        Date: new Date(r.request_date).toLocaleDateString(),
        'Request Detail': r.request_detail,
        Category: r.category_details,
        'Sub Category': r.sub_category_details,
      }));
    } else {
      alert('No data available for selected report.');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    const cleanSheetName = reportType.replace(/[:\/\\\?\*\[\]]/g, '_');
    XLSX.utils.book_append_sheet(workbook, worksheet, cleanSheetName);
    XLSX.writeFile(workbook, `${cleanSheetName}_Report.xlsx`);
  };

  return (
    <div className="p-6 text-black">
      <h2 className="text-2xl font-bold text-blue-700 mb-4">Report Viewer</h2>

      <div className="mb-4">
        <label className="mr-2 font-medium">Select Report:</label>
        <select
          value={reportType}
          onChange={(e) => setReportType(e.target.value)}
          className="border px-3 py-2 rounded"
        >
          <option value="">-- Select Report --</option>
          <option value="Branch List">Branch List</option>
          <option value="Category / Sub-Category">Category / Sub-Category</option>
          <option value="Request">Request</option>
          <option value="Critical Request">Critical Request</option>
        </select>
      </div>

      {reportType === 'Request' && (
        <div className="mb-4">
          <label className="mr-2 font-medium">Filter by Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 rounded"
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
      )}

      <button
        className="mb-6 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        onClick={exportExcel}
      >
        Export Data
      </button>

      {/* Branch List Table */}
      {reportType === 'Branch List' && branches.length > 0 && (
        <div className="overflow-y-auto max-h-[400px] border rounded">
          <table className="w-full text-sm border border-collapse">
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th className="border p-2">Branch Name</th>
                <th className="border p-2">Branch Location</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b, idx) => (
                <tr key={idx}>
                  <td className="border p-2">{b.branch_name}</td>
                  <td className="border p-2">{b.branch_address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Category / Sub-Category Table */}
      {reportType === 'Category / Sub-Category' && categories.length > 0 && (
        <div className="overflow-y-auto max-h-[400px] border rounded mt-4">
          <table className="w-full text-sm border border-collapse">
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th className="border p-2">Category</th>
                <th className="border p-2">Sub Category</th>
              </tr>
            </thead>
            <tbody>
              {categories.flatMap((cat) => {
                const subs = subCategories.filter((s) => s.category_id === cat.category_id);
                return subs.length
                  ? subs.map((s, i) => (
                      <tr key={`${cat.category_id}-${i}`}>
                        <td className="border p-2">{cat.category_name}</td>
                        <td className="border p-2">{s.sub_category_name}</td>
                      </tr>
                    ))
                  : [
                      <tr key={`${cat.category_id}-none`}>
                        <td className="border p-2">{cat.category_name}</td>
                        <td className="border p-2">-</td>
                      </tr>,
                    ];
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Request / Critical Request Table */}

      {showCriticalAlert && (
 <div className="mb-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded">
  <p className="mb-2">
    You're viewing <strong>Critical Requests</strong>. These include:
  </p>
  <ul className="list-disc list-inside ml-4">
    <li>Requests marked as <strong>Critical</strong> from the branch.</li>
    <li>Open requests pending for more than 10 days</li>
  </ul>
</div>
)}

      {(reportType === 'Request' || reportType === 'Critical Request') && requests.length > 0 && (
        <div className="overflow-y-auto max-h-[70vh] border rounded mt-4">
          <table className="w-full text-sm border border-collapse">
            <thead className="bg-blue-100 sticky top-0 z-10">
              <tr>
                <th className="border p-2">Branch</th>
                <th className="border p-2">Status</th>
                <th className="border p-2">Date</th>
                <th className="border p-2">Request Detail</th>
                <th className="border p-2">Category</th>
                <th className="border p-2">Sub Category</th>
              </tr>
            </thead>
            <tbody>
              {requests
                .filter((r) => {
                  if (reportType === 'Critical Request') {
                    const isOpen = r.current_status === 'Open';
                    const diff = (new Date() - new Date(r.request_date)) / (1000 * 60 * 60 * 24);
                    return isOpen && (diff > 9 || r.is_critical === true);
                  }
                  return true;
                })
                .map((r, i) => {
                  const isCriticalOrDelayed =
                    r.current_status === 'Open' &&
                    (new Date() - new Date(r.request_date) > 10 * 24 * 60 * 60 * 1000 || r.is_critical === true);

                  return (
                    <tr key={i} className={isCriticalOrDelayed ? 'bg-white hover:bg-gray-200' : ''}>
                      <td className="border p-2">{r.branch_name}</td>
                      <td className="border p-2">{r.current_status}</td>
                      <td className="border p-2">
                        {new Date(r.request_date).toLocaleDateString()}
                      </td>
                      <td className="border p-2">{r.request_detail}</td>
                      <td className="border p-2">{r.category_details}</td>
                      <td className="border p-2">{r.sub_category_details}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Report;
