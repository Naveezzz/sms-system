"use client";
import React, { useState, useEffect } from "react";

const Category = () => {
  const [categoryName, setCategoryName] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/category');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    const trimmed = categoryName.trim();
    if (!trimmed) {
      setError("Please enter a category name.");
      return;
    }

    const duplicate = categories.some(
      (cat) => cat.category_name.toLowerCase() === trimmed.toLowerCase()
    );

    if (duplicate) {
      setError("Category already exists.");
      setSuccess("");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/category/add-category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryName: trimmed }),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned an invalid response.");
      }

      const data = await response.json();
      if (response.ok) {
        setSuccess("Category added successfully!");
        setError("");
        setCategoryName("");
        fetchCategories();
      } else {
        setError(data.message || "Something went wrong.");
        setSuccess("");
      }
    } catch (err) {
      setError("Error: " + err.message);
      setSuccess("");
    }
  };

  const handleAddSubCategory = async () => {
    const trimmed = subCategoryName.trim();
    if (!trimmed) {
      setError("Please enter a sub-category name.");
      return;
    }

    if (!selectedCategoryId) {
      setError("Please select a category first.");
      return;
    }

    const selectedCategory = categories.find(c => c.category_id === Number(selectedCategoryId));
    const duplicateSub = selectedCategory?.sub_categories?.some(
      (sub) => sub.sub_category_name.toLowerCase() === trimmed.toLowerCase()
    );

    if (duplicateSub) {
      setError("Sub-category already exists under the selected category.");
      setSuccess("");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/category/add-sub-category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId: selectedCategoryId, subCategoryName: trimmed }),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned an invalid response.");
      }

      const data = await response.json();
      if (response.ok) {
        setSuccess("Sub-category added successfully!");
        setError("");
        setSubCategoryName("");
        fetchCategories(); // Refresh categories with sub-categories
      } else {
        setError(data.message || "Something went wrong.");
        setSuccess("");
      }
    } catch (err) {
      setError("Error: " + err.message);
      setSuccess("");
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-8 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold text-center text-blue-700 mb-8">
        Category / Sub-Category
      </h2>

      <label className="block mb-1 font-semibold text-gray-700">
        Category <span className="text-red-600">*</span>
      </label>

      <input
        type="text"
        value={categoryName}
        onChange={(e) => setCategoryName(e.target.value)}
        placeholder="Enter category name"
        className="w-full mb-4 px-4 py-3 border rounded-full shadow-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <button
        onClick={handleAddCategory}
        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-full mb-4 hover:bg-blue-700 transition"
      >
        Add Category
      </button>

      <label className="block mb-1 font-semibold text-gray-700">
        Select Category <span className="text-red-600">*</span>
      </label>

      <select
        value={selectedCategoryId}
        onChange={(e) => setSelectedCategoryId(e.target.value)}
        className="w-full mb-4 px-4 py-3 border rounded-full shadow-sm focus:outline-none text-black focus:ring-2 focus:ring-blue-400"
      >
        <option value="">Select Category</option>
        {categories.map((cat) => (
          <option key={cat.category_id} value={cat.category_id}>
            {cat.category_name}
          </option>
        ))}
      </select>

      <label className="block mb-1 font-semibold text-gray-700">
        Sub-Category <span className="text-red-600">*</span>
      </label>

      <input
        type="text"
        value={subCategoryName}
        onChange={(e) => setSubCategoryName(e.target.value)}
        placeholder="Enter sub-category"
        className="w-full mb-4 px-4 py-3 border rounded-full shadow-sm focus:outline-none text-black focus:ring-2 focus:ring-blue-400"
      />

      <button
        onClick={handleAddSubCategory}
        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-full hover:bg-blue-700 transition"
      >
        Add Sub-Category
      </button>

      {error && <p className="text-red-600 mt-4 text-center">{error}</p>}
      {success && <p className="text-green-600 mt-4 text-center">{success}</p>}
    </div>
  );
};

export default Category;
