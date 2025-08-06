'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

const AddServiceRequest = () => {
  const [branchList, setBranchList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [form, setForm] = useState({
    branchId: '',
    categoryDetails: '',
    subCategoryDetails: '',
    requestDetail: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [branchRes, categoryRes] = await Promise.all([
          axios.get('http://localhost:5000/api/branch'),
          axios.get('http://localhost:5000/api/category')
        ]);
        setBranchList(branchRes.data);
        setCategoryList(categoryRes.data);
      } catch (error) {
        console.error('Dropdown error:', error);
        setError('Failed to load dropdown options');
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!form.categoryDetails) return;
      try {
        const res = await axios.get(
          `http://localhost:5000/api/category/sub-categories/${form.categoryDetails}`
        );
        setSubCategoryList(res.data);
      } catch (err) {
        console.error('Sub-category error:', err);
        setError('Failed to load sub-categories');
      }
    };
    fetchSubCategories();
  }, [form.categoryDetails]);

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
    const res = await axios.post('http://localhost:5000/api/service-request', form);
    if (res.data.success) {
      setMessage('Successfully Service Request was Created');
      setForm({
        branchId: '',
        categoryDetails: '',
        subCategoryDetails: '',
        requestDetail: '',
      });
      setSubCategoryList([]);

      // ✅ Dispatch custom event to notify dashboard
      window.dispatchEvent(new Event('refresh-dashboard-counts'));
    } else {
      setError('Failed to submit request.');
    }
  } catch (err) {
    console.error(err);
    setError('Server error. Please try again.');
  }
};

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg max-w-2xl mx-auto">
      <h2 className="text-2xl font-semibold text-center text-blue-700 mb-4">Create Service Request</h2>

      {message && <p className="text-green-600 text-center font-medium mb-2">{message}</p>}
      {error && <p className="text-red-600 text-center font-medium mb-2">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Branch */}
        <div>
          <label className="block font-medium text-gray-700 mb-1">
            Branch Name <span className="text-red-600">*</span>
          </label>
          <select
            name="branchId"
            value={form.branchId}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl text-black"
          >
            <option value="">Select Branch</option>
            {branchList.map((branch) => (
              <option key={branch.branch_id} value={branch.branch_id}>
                {branch.branch_name}
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block font-medium text-gray-700 mb-1">
            Category <span className="text-red-600">*</span>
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

        {/* Sub Category */}
        <div>
          <label className="block font-medium text-gray-700 mb-1">
            Sub Category <span className="text-red-600">*</span>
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

        {/* Request Detail */}
        <div>
          <label className="block font-medium text-gray-700 mb-1">
            Request Detail <span className="text-red-600">*</span> 
          </label>
          <textarea
            name="requestDetail"
            value={form.requestDetail}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl text-black"
          ></textarea>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition"
        >
          Submit Request
        </button>
      </form>
    </div>
  );
};

export default AddServiceRequest;
