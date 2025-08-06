const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET all branches
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM branch_detail');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching branches:', err);
    res.status(500).json({ message: 'Error fetching branches', error: err.message });
  }
});

router.get('/list', async (req, res) => {
  try {
    const result = await pool.query('SELECT branch_id, branch_name FROM branch_detail');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;
