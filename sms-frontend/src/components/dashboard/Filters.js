const Filters = ({
  branches,
  selectedBranch,
  setSelectedBranch,
  selectedStatus,
  setSelectedStatus,
  fromDate,
  toDate,
  setFromDate,
  setToDate,
  applyFilters,
  clearFilters,
  filterError
}) => (
  <div className="bg-white p-4 rounded-lg shadow mb-6">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <select
        value={selectedBranch}
        onChange={(e) => setSelectedBranch(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-black"
      >
        <option value="">-- Select Branch --</option>
        <option value="all">All Branch</option>
        {branches.map((b) => (
          <option key={b.branch_id} value={b.branch_id}>
            {b.branch_name}
          </option>
        ))}
      </select>

      <select
        value={selectedStatus}
        onChange={(e) => setSelectedStatus(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-black"
      >
        <option value="">-- Select Status --</option>
        <option value="Open">Open</option>
        <option value="In-Progress">In Progress</option>
        <option value="Closed">Closed</option>
        <option value="On Hold">On Hold</option>
        <option value="Reopen">Reopen</option>
        <option value="Additional Details">Additional Details</option>
        <option value="Cancel">Cancel</option>
      </select>

      <input
        type="date"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-black"
      />

      <input
        type="date"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-black"
      />
    </div>

    <div className="mt-4 flex gap-3 flex-wrap">
      <button
        onClick={applyFilters}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
      >
        Apply Filters
      </button>
      <button
        onClick={clearFilters}
        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
      >
        Clear Filters
      </button>
      {filterError && (
        <div className="text-red-600 text-sm mt-1">{filterError}</div>
      )}
    </div>
  </div>
);

export default Filters;
