const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST /api/add-branch
router.post('/', async (req, res) => {
  console.log('Request body:', req.body);

  const {
    username,
    password,
    authType,
    branchName,
    branchAddress,
    state,
    country,
    branchCode,
    primaryPOC,
    primaryContact,
    secondaryPOC,
    secondaryContact,
    mapUrl
  } = req.body;

  try {
    if (!username || !password || !authType || !branchName) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check if username already exists
    const existingUser = await pool.query(
      'SELECT * FROM auth_detail WHERE user_name = $1',
      [username]
    );
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Username already exists' });
    }

    // Check if branch already exists
    let branchId;
    const existingBranch = await pool.query(
      'SELECT branch_id FROM branch_detail WHERE branch_name = $1',
      [branchName]
    );

    if (existingBranch.rows.length > 0) {
      // Use existing branch_id
      branchId = existingBranch.rows[0].branch_id;
    } else {
      // Insert new branch
      const branchInsert = await pool.query(
        `INSERT INTO branch_detail (
          branch_name, branch_address, state, country, branch_code,
          primary_poc, primary_contact, secondary_poc, secondary_contact,
          branch_primary_contact_no, branch_alt_contact_no, map_url
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING branch_id`,
        [
          branchName,
          branchAddress,
          state,
          country,
          branchCode,
          primaryPOC,
          primaryContact,
          secondaryPOC,
          secondaryContact,
          primaryContact,
          secondaryContact,
          mapUrl
        ]
      );
      branchId = branchInsert.rows[0].branch_id;
    }

    // Insert user for the branch
    const authInsert = await pool.query(
      `INSERT INTO auth_detail (auth_type, user_name, passwd, branch_id)
       VALUES ($1, $2, $3, $4)
       RETURNING auth_id`,
      [authType, username, password, branchId]
    );

    const authId = authInsert.rows[0].auth_id;

    // OPTIONAL: Only update branch_detail with auth_id if newly created
    if (existingBranch.rows.length === 0) {
      await pool.query(
        `UPDATE branch_detail SET auth_id = $1 WHERE branch_id = $2`,
        [authId, branchId]
      );
    }

    res.json({
      success: true,
      message: 'Branch and user added successfully',
      branchId,
      authId
    });

  } catch (err) {
    console.error('Add Branch Error:', err.message);
    console.error(err.stack);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
      error: err.message
    });
  }
});

module.exports = router;
