const express = require("express");
const router = express.Router();
const pool = require("../db");

// Add Category
router.post("/add-category", async (req, res) => {
  try {
    const { categoryName } = req.body;

    const result = await pool.query(
      "INSERT INTO category_detail (category_name) VALUES ($1) RETURNING *",
      [categoryName]
    );

    res.status(200).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      // Unique violation
      return res.status(400).json({ message: "Category already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Error adding category" });
  }
});


// Add Sub-Category
router.post("/add-sub-category", async (req, res) => {
  try {
    const { categoryId, subCategoryName } = req.body;

    const result = await pool.query(
      "INSERT INTO sub_category_detail (category_id, sub_category_name) VALUES ($1, $2) RETURNING *",
      [categoryId, subCategoryName]
    );

    res.status(200).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ message: "Sub-category already exists in this category" });
    }
    console.error(err);
    res.status(500).json({ message: "Error adding sub-category" });
  }
});

router.get("/category/:categoryId", async (req, res) => {
  try {
    const { categoryId } = req.params;
    const result = await pool.query(
      "SELECT sub_category_id, sub_category_name FROM sub_category_detail WHERE category_id = $1",
      [categoryId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching sub-categories", err);
    res.status(500).json({ message: "Error fetching sub-categories" });
  }
});

// GET sub-categories by category ID
router.get("/sub-categories/:categoryId", async (req, res) => {
  try {
    const { categoryId } = req.params;
    const result = await pool.query(
      "SELECT sub_category_id, sub_category_name FROM sub_category_detail WHERE category_id = $1",
      [categoryId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error("Error fetching sub-categories", err);
    res.status(500).json({ message: "Error fetching sub-categories" });
  }
});

// In sms-backend/routes/category.js
router.get('/category', async (req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT category_details FROM category_detail');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get All Categories
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM category_detail');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET subcategories by category name
router.get('/subcategories/:categoryName', async (req, res) => {
  const { categoryName } = req.params;
  try {
    const result = await pool.query(
      `SELECT s.sub_category_id, s.sub_category_name 
       FROM sub_category_detail s
       JOIN category_detail c ON s.category_id = c.category_id
       WHERE c.category_name = $1`,
      [categoryName]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching subcategories:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

router.get('/list', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM category_detail');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
