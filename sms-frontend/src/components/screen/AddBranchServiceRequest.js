'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';

const AddBranchServiceRequest = () => {
  const [branchId, setBranchId] = useState('');
  const [branchName, setBranchName] = useState('');
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [requestDetail, setRequestDetail] = useState('');
  const [isCritical, setIsCritical] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const storedBranchId = localStorage.getItem('branch_id');
    setBranchId(storedBranchId);

    const fetchBranchName = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/service-request/branch');
        const branch = res.data.find((b) => b.branch_id.toString() === storedBranchId);
        if (branch) setBranchName(branch.branch_name);
      } catch (err) {
        console.error('Failed to fetch branch name', err);
      }
    };

    fetchBranchName();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/service-request/category');
        setCategories(res.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      axios
        .get(`http://localhost:5000/api/service-request/category/sub-categories/${selectedCategory}`)
        .then((res) => setSubCategories(res.data))
        .catch((err) => console.error('Error fetching sub-categories:', err));
    } else {
      setSubCategories([]);
    }
  }, [selectedCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCategory || !selectedSubCategory || !requestDetail) {
      setMessage('Please fill in all required fields.');
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/service-request', {
  branchId,
  categoryDetails: selectedCategory,
  subCategoryDetails: selectedSubCategory,
  requestDetail,
  responseDetail,
  isCritical  // ✅ use camelCase to match backend
});
      setMessage(res.data.message || 'Request submitted successfully.');

      // Reset fields
      setSelectedCategory('');
      setSelectedSubCategory('');
      setRequestDetail('');
      setSubCategories([]);
      setIsCritical(false); 
      window.dispatchEvent(new Event('refresh-dashboard-counts'));
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Error creating service request:', err);
      setMessage('Failed to submit request.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow text-black">
      <h2 className="text-2xl font-semibold mb-6 text-blue-700 text-center">Create Service Request</h2>

      {message && (
        <div className="mb-4 p-3 rounded text-white bg-green-600 text-center">{message}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">
            Branch Name<span className="text-red-600">*</span>
          </label>
          <select
            disabled
            value={branchId}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 bg-gray-100 cursor-not-allowed text-gray-700"
          >
            <option>{branchName}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Category<span className="text-red-600">*</span>
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-4 py-3"
            required
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Sub-Category<span className="text-red-600">*</span>
          </label>
          <select
            value={selectedSubCategory}
            onChange={(e) => setSelectedSubCategory(e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-4 py-3"
            required
          >
            <option value="">Select Sub-Category</option>
            {subCategories.map((s) => (
              <option key={s.sub_category_id} value={s.sub_category_id}>
                {s.sub_category_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Request Detail<span className="text-red-600">*</span>
          </label>
          <textarea
            value={requestDetail}
            onChange={(e) => setRequestDetail(e.target.value)}
            rows="4"
            className="w-full border border-gray-300 rounded-xl px-4 py-3"
            required
          ></textarea>
        </div>

        {/* ✅ Critical Checkbox */}
        <div className="flex items-center space-x-2 mt-2">
  <input
    type="checkbox"
    id="critical"
    checked={isCritical}
    onChange={(e) => setIsCritical(e.target.checked)}
    className="w-4 h-4"
  />
  <label htmlFor="critical" className="text-sm text-gray-700 font-medium">
    Mark as Critical Request
  </label>
</div>

        <button
          type="submit"
          className="w-full bg-blue-700 hover:bg-blue-800 text-white font-medium py-3 px-4 rounded-xl"
        >
          Submit Request
        </button>
      </form>
    </div>
  );
};

export default AddBranchServiceRequest;
