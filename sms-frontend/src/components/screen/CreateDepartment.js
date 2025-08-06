import React, { useEffect, useState } from 'react';
import axios from 'axios';

const CreateDepartment = () => {
  const [branches, setBranches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    branchName: '',
    branchCode: '',
    categoryIds: []
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBranches();
    fetchCategories();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/branch/list');
      setBranches(res.data);
    } catch (err) {
      console.error('Error fetching branches:', err);
    }
  };

  const fetchCategories = async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/category');
    if (Array.isArray(res.data)) {
      setCategories(res.data);
    } else {
      console.error('Invalid data format for categories:', res.data);
    }
  } catch (err) {
    console.error('Error fetching categories:', err);
  }
};

  const handleBranchChange = (e) => {
    const selectedBranch = branches.find((b) => b.branch_name === e.target.value);
    setForm({
      ...form,
      branchName: selectedBranch.branch_name,
      branchCode: selectedBranch.branch_id.toString()
    });
  };

  const handleCategoryChange = (categoryId, isChecked) => {
  const updatedCategories = isChecked
    ? [...form.categoryIds, categoryId]
    : form.categoryIds.filter((id) => id !== categoryId);

  setForm({ ...form, categoryIds: updatedCategories });
};

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/department/create', {
        username: form.username,
        password: form.password,
        branchName: form.branchName,
        categoryIds: form.categoryIds
      });

      setMessage(res.data.message);
      setForm({
        username: '',
        password: '',
        confirmPassword: '',
        branchName: '',
        branchCode: '',
        categoryIds: []
      });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Server Error');
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Create Department User</h2>
      {message && <p className="mb-4 text-green-600">{message}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block mb-1 font-semibold">Branch Name</label>
          <select
            value={form.branchName}
            onChange={handleBranchChange}
            className="w-full border px-4 py-2 rounded"
            required
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b.branch_id} value={b.branch_name}>
                {b.branch_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-semibold">Branch Code</label>
          <input
            type="text"
            value={form.branchCode}
            readOnly
            className="w-full border px-4 py-2 rounded bg-gray-100"
          />
        </div>

        <div>
  <label className="block mb-1 font-semibold">Assign Categories</label>
  <div className="flex flex-col space-y-1 max-h-40 overflow-y-auto border rounded px-3 py-2">
    {categories.map(category => (
      <label key={category.category_id} className="flex items-center">
        <input
          type="checkbox"
          checked={form.categoryIds.includes(category.category_id)}
          onChange={(e) => handleCategoryChange(category.category_id, e.target.checked)}
          className="mr-2"
        />
        {category.category_details || category.category_name || 'Unnamed Category'}
      </label>
    ))}
  </div>
</div>

        <div>
          <label className="block mb-1 font-semibold">Username</label>
          <input
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            className="w-full border px-4 py-2 rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full border px-4 py-2 rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-semibold">Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            className="w-full border px-4 py-2 rounded"
          />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
          Create Department User
        </button>
      </form>
    </div>
  );
};

export default CreateDepartment;
