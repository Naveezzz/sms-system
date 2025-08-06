const express = require("express");
const router = express.Router();
const pool = require("../db");

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT AUTH_TYPE FROM AUTH_DETAIL WHERE USER_NAME = $1 AND PASSWD = $2",
      [username, password]
    );

    if (result.rows.length > 0) {
      res.json({ AUTH_TYPE: result.rows[0].auth_type });
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
