'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

const EditServiceRequest = () => {
  const [requestList, setRequestList] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [form, setForm] = useState({
    categoryDetails: '',
    subCategoryDetails: '',
    responseDetail: '',
    requestDetail: '',
  });
  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load all request branch names
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/service-request/list");
        setRequestList(res.data);
      } catch (err) {
        console.error("Failed to fetch requests", err);
        setError("Could not load request list");
      }
    };

    fetchRequests();
  }, []);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/category');
        setCategoryList(res.data);
      } catch (err) {
        console.error('Failed to fetch categories', err);
        setError("Could not load categories");
      }
    };
    fetchCategories();
  }, []);

  // Load sub-categories when category changes
  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!form.categoryDetails) return;
      try {
        const res = await axios.get(`http://localhost:5000/api/category/sub-categories/${form.categoryDetails}`);
        setSubCategoryList(res.data);
      } catch (err) {
        console.error('Sub-category load error', err);
        setError("Could not load sub-categories");
      }
    };
    fetchSubCategories();
  }, [form.categoryDetails]);

  // Load selected request details
  useEffect(() => {
    const fetchRequestDetails = async () => {
      if (!selectedRequestId) return;
      try {
        const res = await axios.get(`http://localhost:5000/api/service-request/${selectedRequestId}`);
        const data = res.data;
        setForm({
          categoryDetails: data.category_details,
          subCategoryDetails: data.sub_category_details,
          responseDetail: data.response_detail,
          requestDetail: data.request_detail,
        });
      } catch (err) {
        console.error('Failed to load request details', err);
        setError('Failed to load request details');
      }
    };
    fetchRequestDetails();
  }, [selectedRequestId]);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage('');
  setError('');

  try {
    const res = await axios.put(
      `http://localhost:5000/api/service-request/${selectedRequestId}`,
      form
    );

    if (res.data?.success) {
      setMessage(res.data.message || 'Request updated successfully');

      // ✅ Clear form after success
      setSelectedRequestId('');
      setForm({
        categoryDetails: '',
        subCategoryDetails: '',
        responseDetail: '',
        requestDetail: '',
      });
      setSubCategoryList([]);

      // ✅ Dispatch refresh event for dashboard
      window.dispatchEvent(new Event('refresh-dashboard-counts'));

      // ✅ Optional: auto-hide message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } else {
      setError(res.data?.message || 'Unexpected error during update');
    }
  } catch (err) {
    const msg = err.response?.data?.message || 'Server error during update';
    console.error('Update error:', err.response?.data || err.message);
    setError(msg);
  }
};

  return (
    <div className="max-w-2xl mx-auto bg-white shadow-lg p-6 rounded-xl">
      <h2 className="text-2xl font-bold text-center mb-4 text-blue-700">Modify Service Request</h2>

      {message && <p className="text-green-600 font-medium text-center">{message}</p>}
      {error && <p className="text-red-600 font-medium text-center">{error}</p>}

      <div className="mb-4">
        <label className="block mb-1 font-medium text-black">
          Select Request <span className="text-red-600">*</span>
        </label>
        <select
          className="w-full border px-4 py-2 rounded-xl text-black"
          value={selectedRequestId}
          onChange={(e) => setSelectedRequestId(e.target.value)}
        >
          <option value="">-- Select Request --</option>
          {requestList.map((req) => (
  <option key={req.request_id} value={req.request_id}>
    {req.branch_name} - {req.category_name}
  </option>
))}
        </select>
      </div>

      {selectedRequestId && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1 text-black">
              Category<span className="text-red-600">*</span>
            </label>
            <select
              name="categoryDetails"
              value={form.categoryDetails}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl text-black"
            >
              <option value="">Select Category</option>
              {categoryList.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1 text-black">
              Sub Category<span className="text-red-600">*</span>
            </label>
            <select
              name="subCategoryDetails"
              value={form.subCategoryDetails}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl text-black"
            >
              <option value="">Select Sub Category</option>
              {subCategoryList.map((sub) => (
                <option key={sub.sub_category_id} value={sub.sub_category_id}>
                  {sub.sub_category_name}
                </option>
              ))}
            </select>
          </div>

          

          <div>
            <label className="block font-medium mb-1 text-black">
              Request Detail<span className="text-red-600">*</span>
            </label>
            <textarea
              name="requestDetail"
              value={form.requestDetail}
              onChange={handleChange}
              rows={4}
              className="w-full border px-4 py-2 rounded-xl text-black"
              required
            />
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700">
            Update Request
          </button>
        </form>
      )}
    </div>
  );
};

export default EditServiceRequest;