const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query(
      'SELECT * FROM auth_detail WHERE user_name = $1 AND passwd = $2',
      [username, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = result.rows[0];

    let branchInfo = {};

    // Check if user is branch role and has a valid branch_id
    if (
      (user.auth_type === 'Branch Admin' || user.auth_type === 'Branch Non-Admin') &&
      user.branch_id
    ) {
      const branchResult = await pool.query(
        'SELECT branch_id, branch_name FROM branch_detail WHERE branch_id = $1',
        [user.branch_id]
      );

      if (branchResult.rows.length === 0) {
        return res
          .status(400)
          .json({ success: false, message: 'Branch info missing in server response.' });
      }

      branchInfo = branchResult.rows[0];
    }

    res.json({
      success: true,
      userName: user.user_name,
      authType: user.auth_type,
      authId: user.auth_id,
      ...branchInfo,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

module.exports = router;
