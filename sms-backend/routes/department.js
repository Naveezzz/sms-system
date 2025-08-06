const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST: Create Department User
router.post('/create', async (req, res) => {
  const { username, password, branchName, categoryIds } = req.body;

  try {
    // Check if user already exists
    const userCheck = await pool.query(
      'SELECT * FROM auth_detail WHERE user_name = $1',
      [username]
    );
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Get branch_id from name
    const branchResult = await pool.query(
      'SELECT branch_id FROM branch_detail WHERE branch_name = $1',
      [branchName]
    );
    if (branchResult.rows.length === 0) {
      return res.status(400).json({ message: 'Branch not found' });
    }
    const branchId = branchResult.rows[0].branch_id;

    // Insert user (no password hashing)
    const authInsert = await pool.query(
      `INSERT INTO auth_detail (user_name, passwd, auth_type, branch_id)
       VALUES ($1, $2, 'Branch Non-Admin', $3)
       RETURNING auth_id`,
      [username, password, branchId]
    );
    const authId = authInsert.rows[0].auth_id;

    // Insert into dept_detail
    for (const categoryId of categoryIds) {
      await pool.query(
        `INSERT INTO dept_detail (auth_id, branch_id, category_id)
         VALUES ($1, $2, $3)`,
        [authId, branchId, categoryId]
      );
    }

    res.status(201).json({ message: 'Department user created successfully' });
  } catch (err) {
    console.error('Error creating department user:', err);
    res.status(500).json({ message: 'Server Error' });
  }
});


// GET: List all categories
router.get('/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT category_id, category_details FROM category_detail');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ message: 'Server Error' });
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
