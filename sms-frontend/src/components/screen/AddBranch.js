'use client';

import { useEffect, useState } from 'react';
import { Country, State } from 'country-state-city';
import axios from 'axios';
import Select from 'react-select';

const initialFormState = {
  branchName: '',
  branchCode: '',
  authType: '',
  country: '',
  state: '',
  branchAddress: '',
  primaryPOC: '',
  primaryContact: '',
  secondaryPOC: '',
  secondaryContact: '',
  mapUrl: '',
  username: '',
  password: '',
  confirmPassword: '',
};

const AddBranch = () => {
  const [form, setForm] = useState(initialFormState);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setCountries(Country.getAllCountries());
  }, []);

  useEffect(() => {
    if (form.country) {
      setStates(State.getStatesOfCountry(form.country));
    } else {
      setStates([]);
    }
  }, [form.country]);

  useEffect(() => {
    if (form.authType === 'Branch Non-Admin') {
      fetchCategories();
    }
  }, [form.authType]);

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/category/list');
      const formatted = data.map((cat) => ({
        label: cat.category_name,
        value: cat.category_id,
      }));
      setCategories(formatted);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'country' ? { state: '' } : {}),
    }));
  };

  const handleCategoryChange = (selectedOptions) => {
    setSelectedCategories(selectedOptions.map((option) => option.value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }

    {/*if (form.authType === 'Branch Non-Admin' && selectedCategories.length === 0) {
      return setError('Please select at least one category.');
  }*/}

    try {
      const { data } = await axios.post('http://localhost:5000/api/add-branch', {
        ...form,
        categories: selectedCategories,
      });

      if (data.success) {
        setMessage('Branch added successfully!');
        setForm(initialFormState);
        setSelectedCategories([]);
      } else {
        setError(data.message || 'Failed to add branch.');
      }
    } catch (err) {
      setError('Server error. Please try again later.');
    }
  };

  return (
    <div className="p-6 bg-white shadow-xl rounded-xl w-full max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-800">Create Branch</h2>

      {message && <p className="text-green-600 mb-4 text-center">{message}</p>}
      {error && <p className="text-red-600 mb-4 text-center">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Branch Name */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Branch Name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="branchName"
            value={form.branchName}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Branch Name..."
          />
        </div>

        {/* Branch Code */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Branch Code <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="branchCode"
            value={form.branchCode}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Branch Code..."
          />
        </div>

        {/* Authorize Type */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Authorize Type <span className="text-red-600">*</span>
          </label>
          <select
            name="authType"
            value={form.authType}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
          >
            <option value="">--Select--</option>
            <option value="Super Admin">Super Admin</option>
            <option value="Admin">Admin</option>
            <option value="Branch Admin">Branch Admin</option>
            <option value="Branch Non-Admin">Branch Non-Admin</option>
          </select>
        </div>

        {/*{form.authType === 'Branch Non-Admin' && (
          <div>
            <label className="block mb-1 font-semibold text-gray-700">
              Select Categories <span className="text-red-600">*</span>
            </label>
            <Select
              isMulti
              options={categories}
              value={categories.filter((cat) => selectedCategories.includes(cat.value))}
              onChange={handleCategoryChange}
              className="text-black w-full px-4 py-2 rounded-xl border"
              classNamePrefix="react-select "
              placeholder="Select Categories..."
            />
          </div>
        )}*/}

        {/* Country */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Country <span className="text-red-600">*</span>
          </label>
          <select
            name="country"
            value={form.country}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
          >
            <option value="">--Select Country--</option>
            {countries.map((c) => (
              <option key={c.isoCode} value={c.isoCode}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* State */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            State <span className="text-red-600">*</span>
          </label>
          <select
            name="state"
            value={form.state}
            onChange={handleChange}
            required
            disabled={!form.country}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
          >
            <option value="">--Select State--</option>
            {states.map((s) => (
              <option key={s.isoCode} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Branch Address */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Branch Address <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="branchAddress"
            value={form.branchAddress}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Branch Address..."
          />
        </div>

        {/* Primary Contact Person */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Primary Contact Person <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="primaryPOC"
            value={form.primaryPOC}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Primary Contact Person..."
          />
        </div>

        {/* Primary Contact */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Primary Contact <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="primaryContact"
            value={form.primaryContact}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Primary Contact..."
          />
        </div>

        {/* Secondary Contact Person */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Secondary Contact Person
          </label>
          <input
            type="text"
            name="secondaryPOC"
            value={form.secondaryPOC}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Secondary Contact Person..."
          />
        </div>

        {/* Secondary Contact */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Secondary Contact
          </label>
          <input
            type="text"
            name="secondaryContact"
            value={form.secondaryContact}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Secondary Contact..."
          />
        </div>

        {/* Map URL */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">Map URL</label>
          <input
            type="text"
            name="mapUrl"
            value={form.mapUrl}
            onChange={handleChange}
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Map URL..."
          />
        </div>

        {/* Username */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Username <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Username..."
          />
        </div>

        {/* Password */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Password <span className="text-red-600">*</span>
          </label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Password..."
          />
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block mb-1 font-semibold text-gray-700">
            Confirm Password <span className="text-red-600">*</span>
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-300 text-black"
            placeholder="Enter Confirm Password..."
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-full"
        >
          Add Branch
        </button>
      </form>
    </div>
  );
};

export default AddBranch;
