'use client';
import React, { useState } from 'react';

const RequestTable = ({
  filteredRequests,
  entriesPerPage,
  setEntriesPerPage,
  currentPage,
  setCurrentPage,
  generateExcel,
  handleTakeAction
}) => {
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);
  const [sortByDateAsc, setSortByDateAsc] = useState(false);

  const isCritical = (r) => {
    const ageMs = new Date() - new Date(r.request_date);
    return (
      r.current_status === 'Open' &&
      (ageMs > 9 * 24 * 60 * 60 * 1000 || r.is_critical === true)
    );
  };

  const criticalRequests = filteredRequests.filter(isCritical);
  const visibleRequests = showCriticalOnly ? criticalRequests : filteredRequests;

  const sortedRequests = [...visibleRequests].sort((a, b) => {
    const dateA = new Date(a.request_date);
    const dateB = new Date(b.request_date);
    return sortByDateAsc ? dateA - dateB : dateB - dateA;
  });

  const paginatedRequests = sortedRequests.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage
  );
  const totalPages = Math.ceil(visibleRequests.length / entriesPerPage);

  if (filteredRequests.length === 0) return null;

  return (
    <>
      {/* 🔴 Critical Alert Banner */}
      {criticalRequests.length > 0 && (
        <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded flex justify-between items-center">
          <span>
            ⚠️ <strong>{criticalRequests.length}</strong> critical request(s) (delayed or marked as critical).
          </span>
          <button
            onClick={() => {
              setShowCriticalOnly(!showCriticalOnly);
              setCurrentPage(1);
            }}
            className="ml-4 bg-red-200 hover:bg-red-300 text-sm px-3 py-1 rounded"
          >
            {showCriticalOnly ? 'Show All' : 'Show Critical'}
          </button>
        </div>
      )}

      {/* Controls */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-black">
          <select
            value={entriesPerPage}
            onChange={(e) => {
              setEntriesPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-gray-300 rounded px-2 py-1 text-sm"
          >
            {[10, 20, 50].map((num) => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
          <label className="text-sm">Per page</label>
        </div>
        <button
          onClick={generateExcel}
          className="bg-green-600 hover:bg-green-700 text-white text-sm px-4 py-2 rounded shadow"
        >
          Download Excel
        </button>
      </div>

      {/* Table */}
      <div className="rounded-lg shadow overflow-auto max-h-[400px]">
        <table className="min-w-full bg-white border text-sm text-gray-800">
          <thead className="bg-blue-100 text-blue-900 uppercase sticky top-0 z-10">
            <tr>
              <th className="px-4 py-3 text-left">Branch</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Sub Category</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th
                className="px-4 py-3 text-left cursor-pointer select-none"
                onClick={() => {
                  setSortByDateAsc((prev) => !prev);
                  setCurrentPage(1);
                }}
              >
                Date {sortByDateAsc ? '▲' : '▼'}
              </th>
              <th className="px-4 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRequests.map((r, i) => {
              const isRowCritical = isCritical(r);

              // Determine button label
              let actionLabel = 'View';
              if (r.current_status === 'Open') actionLabel = 'Start Process';
              else if (r.current_status === 'In-Progress') actionLabel = 'Complete Request';

              return (
                <tr
                  key={i}
                  className={`border-t transition-colors duration-200 ${
                    isRowCritical
                      ? 'bg-red-300 hover:bg-red-400'
                      : 'bg-white hover:bg-gray-200'
                  }`}
                >
                  <td className="px-4 py-3">{r.branch_name}</td>
                  <td className="px-4 py-3">{r.category_details}</td>
                  <td className="px-4 py-3">{r.sub_category_details}</td>
                  <td className="px-4 py-3">
                    <span>{r.current_status}</span>
                    {(r.is_critical || isRowCritical) && (
                      <span className="ml-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded">
                        Critical
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {new Date(r.request_date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleTakeAction(r)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3 py-1 rounded-full shadow whitespace-nowrap"
                    >
                      {actionLabel}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex justify-between items-center">
        <span className="text-sm text-gray-600">
          Showing {(currentPage - 1) * entriesPerPage + 1} to{' '}
          {Math.min(currentPage * entriesPerPage, visibleRequests.length)} of{' '}
          {visibleRequests.length} entries
        </span>
        <div className="space-x-2 text-black">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="bg-gray-300 hover:bg-gray-400 text-sm px-2 py-1 rounded"
          >
            Prev
          </button>
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="bg-gray-300 hover:bg-gray-400 text-sm px-2 py-1 rounded"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
};

export default RequestTable;
