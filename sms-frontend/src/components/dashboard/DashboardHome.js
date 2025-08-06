import Filters from './Filters';
import RequestTable from './RequestTable';
import ActionModal from './ActionModal';
import DashboardCard from './DashboardCard';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import axios from 'axios';

const DashboardHome = ({
  counts,
  branches,
  selectedBranch,
  setSelectedBranch,
  selectedStatus,
  setSelectedStatus,
  fromDate,
  toDate,
  setFromDate,
  setToDate,
  filteredRequests,
  setFilteredRequests,
  filterError,
  setFilterError,
  showModal,
  setShowModal,
  requestData,
  setRequestData,
  nextStatus,
  setNextStatus,
  documentFile,
  setDocumentFile,
  responseDetail,
  setResponseDetail,
  entriesPerPage,
  setEntriesPerPage,
  currentPage,
  setCurrentPage,
  fetchCounts,
}) => {
  const applyFilters = async () => {
    if (!selectedBranch && !selectedStatus) {
      setFilterError('Please select at least Branch or Status to apply filters.');
      setFilteredRequests([]);
      return;
    }
    setFilterError('');
    const role = sessionStorage.getItem('role') || '';
    const branch_id = role.toLowerCase().includes('branch')
      ? sessionStorage.getItem('branch_id')
      : selectedBranch === 'all'
        ? ''
        : selectedBranch;
    try {
      const res = await axios.get('http://localhost:5000/api/service-request/view', {
        params: {
          role,
          branch_id,
          status: selectedStatus || '',
          from_date: fromDate || '',
          to_date: toDate || '',
        },
      });
      setFilteredRequests(res.data);
      setCurrentPage(1);
    } catch (err) {
      console.error('Error applying filters:', err);
      setFilterError('Error fetching filtered data. Please try again.');
    }
  };

  const clearFilters = () => {
    setSelectedBranch('');
    setSelectedStatus('');
    setFromDate('');
    setToDate('');
    setFilteredRequests([]);
    setFilterError('');
    setCurrentPage(1);
  };

  const generateExcel = () => {
    const data = filteredRequests.map((r) => ({
      Branch: r.branch_name,
      Category: r.category_details || '-',
      Sub_Category: r.sub_category_details || '-',
      Status: r.current_status,
      Request_Date: new Date(r.request_date).toLocaleDateString(),
    }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Service Requests');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'ServiceRequests.xlsx');
  };

  const handleTakeAction = (request) => {
    setRequestData(request);
    setNextStatus('');
    setDocumentFile(null);
    setResponseDetail('');
    setShowModal(true);
  };

  return (
    <div>
      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <DashboardCard title="Total Requests" count={counts.total} />
        <DashboardCard title="Open Requests" count={counts.open} />
        <DashboardCard title="In Progress" count={counts.in_progress} />
        <DashboardCard title="Closed Requests" count={counts.closed} />
      </div>

      {/* Filters */}
      <Filters
        branches={branches}
        selectedBranch={selectedBranch}
        setSelectedBranch={setSelectedBranch}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        fromDate={fromDate}
        toDate={toDate}
        setFromDate={setFromDate}
        setToDate={setToDate}
        applyFilters={applyFilters}
        clearFilters={clearFilters}
        filterError={filterError}
      />

      {/* Table */}
      <RequestTable
        filteredRequests={filteredRequests}
        entriesPerPage={entriesPerPage}
        setEntriesPerPage={setEntriesPerPage}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        generateExcel={generateExcel}
        handleTakeAction={handleTakeAction}
      />

      {/* Modal */}
      <ActionModal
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
        applyFilters={applyFilters}
        fetchCounts={fetchCounts}
      />
    </div>
  );
};

export default DashboardHome;
