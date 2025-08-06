import axios from 'axios';
import { useState } from 'react';
import { Eye, Download } from 'lucide-react';

const ActionModal = ({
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
  applyFilters,
  fetchCounts
}) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!showModal || !requestData) return null;

  const handleUpdateStatus = async () => {
    if (!requestData) return;

    try {
      if (requestData.current_status === 'Open') {
        await axios.put(`http://localhost:5000/api/service-request/${requestData.request_id}`, {
          current_status: 'In-Progress'
        });
      } else if (requestData.current_status === 'In-Progress') {
        if (!nextStatus) {
          alert('Please select a status.');
          return;
        }

        if (nextStatus === 'Closed') {
          const formData = new FormData();
          if (documentFile) formData.append('documents', documentFile);
          formData.append('response_detail', responseDetail);

          await axios.post(
            `http://localhost:5000/api/service-request/upload/${requestData.request_id}`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
        }

        await axios.put(
          `http://localhost:5000/api/service-request/update-status/${requestData.request_id}`,
          {
            status: nextStatus,
            additional_info: responseDetail
          }
        );
      }

      closeModal();
      applyFilters();
      fetchCounts();
    } catch (err) {
      console.error('Error updating request:', err);
      alert('Failed to update request.');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setRequestData(null);
    setNextStatus('');
    setDocumentFile(null);
    setResponseDetail('');
  };

  const getFileIcon = (filename) => {
    const ext = filename?.split('.').pop().toLowerCase();
    if (['pdf'].includes(ext)) return '📄';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return '🖼️';
    if (['doc', 'docx'].includes(ext)) return '📝';
    return '📁';
  };

  const handleDownload = (fileName) => {
    const link = document.createElement('a');
    link.href = `http://localhost:5000/uploads/${fileName}`;
    link.download = fileName;
    link.click();
  };

  const uploadedFiles = requestData?.document_path ? requestData.document_path.split(',') : [];

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center pointer-events-auto">
      <div
        className="bg-white text-black rounded-lg w-[90%] max-w-xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold mb-4 text-blue-700">Request Details</h3>

        <div className="space-y-2 text-sm">
          <p><strong>Request ID:</strong> {requestData?.request_id}</p>
          <p><strong>Branch:</strong> {requestData?.branch_name}</p>
          <p><strong>Category:</strong> {requestData?.category_details}</p>
          <p><strong>Sub Category:</strong> {requestData?.sub_category_details}</p>
          <p><strong>Status:</strong> {requestData?.current_status}</p>
          <p><strong>Date:</strong> {new Date(requestData?.request_date).toLocaleDateString()}</p>
          <p><strong>Request Detail:</strong> {requestData?.request_detail || 'N/A'}</p>
        </div>

        {requestData.current_status === 'In-Progress' && (
          <div className="mt-4 space-y-4">
            <div>
              <label className="block font-medium mb-1">Next Status</label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">-- Select Status --</option>
                <option value="Closed">Closed</option>
                <option value="On hold">On Hold</option>
                <option value="Reopen">Reopen</option>
                <option value="Additional Information">Additional Information</option>
                <option value="Cancel">Cancel</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Response Detail</label>
              <textarea
                className="w-full border px-3 py-2 rounded resize-none"
                rows={4}
                placeholder="Enter your response here..."
                value={responseDetail}
                onChange={(e) => setResponseDetail(e.target.value)}
              />
            </div>

            {nextStatus === 'Closed' && (
              <div>
                <label className="block font-medium mb-2">Upload Document</label>
                <div className="flex items-center gap-4">
                  <label className="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700">
                    Choose File
                    <input
                      type="file"
                      onChange={(e) => setDocumentFile(e.target.files[0])}
                      className="hidden"
                    />
                  </label>
                  <span className="text-sm text-gray-700">
                    {documentFile?.name || 'No file chosen'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {uploadedFiles.length > 0 && (
          <div className="mt-4">
            <label className="block font-medium mb-2">Uploaded Document(s)</label>
            <ul className="space-y-2">
              {uploadedFiles.map((file, index) => (
                <li key={index} className="flex items-center justify-between bg-gray-100 px-4 py-2 rounded">
                  <span>{getFileIcon(file)} {file}</span>
                  <div className="flex gap-3">
                    <button onClick={() => setPreviewOpen(true)} className="text-blue-600 hover:text-blue-800">
                      <Eye size={18} />
                    </button>
                    <button onClick={() => handleDownload(file)} className="text-green-600 hover:text-green-800">
                      <Download size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={handleUpdateStatus}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            {requestData.current_status === 'Open' ? 'Start Process' : 'Submit'}
          </button>
          <button
            onClick={closeModal}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Close
          </button>
        </div>

        {/* Preview Modal */}
        {previewOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
            <div className="bg-white p-4 rounded-lg w-[90%] max-w-3xl max-h-[80vh] overflow-auto shadow-lg">
              <h3 className="text-lg font-semibold mb-4">Document Preview</h3>
              <iframe
                src={`http://localhost:5000/uploads/${uploadedFiles[0]}`}
                className="w-full h-[60vh] border"
                title="File Preview"
              />
              <div className="text-right mt-4">
                <button
                  onClick={() => setPreviewOpen(false)}
                  className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ActionModal;
