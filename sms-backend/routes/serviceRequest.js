const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');


// Upload folder setup

const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });
module.exports = upload;

// ✅ View service requests (filters)
router.get('/view', async (req, res) => {
  try {
    const {
      role,
      branch_id,
      status,
      from_date,
      to_date,
      category_details,
      sub_category_details,
    } = req.query;

    let query = `
      SELECT sr.request_id, bd.branch_name,
       cd.category_name AS category_details,
       scd.sub_category_name AS sub_category_details,
       sr.current_status, sr.request_date,
       sr.modified_date, sr.response_detail, sr.request_detail,
       sr.document_path, sr.is_critical
      FROM service_request sr
      LEFT JOIN branch_detail bd ON sr.branch_id = bd.branch_id
      LEFT JOIN category_detail cd ON NULLIF(sr.category_details, '')::INTEGER = cd.category_id
      LEFT JOIN sub_category_detail scd ON NULLIF(sr.sub_category_details, '')::INTEGER = scd.sub_category_id
      WHERE 1=1
    `;

    const values = [];
    let index = 1;

    if (role?.toLowerCase().includes("branch") && branch_id) {
      query += ` AND sr.branch_id = $${index++}`;
      values.push(parseInt(branch_id));
    } else if (branch_id) {
      query += ` AND sr.branch_id = $${index++}`;
      values.push(parseInt(branch_id));
    }

    if (status) {
      query += ` AND sr.current_status = $${index++}`;
      values.push(status);
    }

    if (from_date) {
      query += ` AND sr.request_date >= $${index++}`;
      values.push(from_date);
    }

    if (to_date) {
      query += ` AND sr.request_date <= $${index++}`;
      values.push(to_date);
    }

    if (category_details) {
      query += ` AND cd.category_name = $${index++}`;
      values.push(category_details);
    }

    if (sub_category_details) {
      query += ` AND scd.sub_category_name = $${index++}`;
      values.push(sub_category_details);
    }

    query += ` ORDER BY sr.request_date DESC`;

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error("Error in /view route:", err.message);
    res.status(500).json({ success: false, message: 'Error fetching service requests', error: err.message });
  }
});

// ✅ Create request
router.post('/', async (req, res) => {
  const { branchId, categoryDetails, subCategoryDetails, responseDetail, requestDetail, isCritical } = req.body;

  try {
    await pool.query(
  `INSERT INTO service_request
   (branch_id, category_details, sub_category_details, response_detail, request_detail, request_date, current_status, is_critical)
   VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, 'Open', $6)`,
  [branchId, categoryDetails, subCategoryDetails, responseDetail, requestDetail, isCritical]
);

    // You don't need to store `isCritical` — just send it back if needed
    res.json({ success: true, message: 'Service request submitted successfully', isCritical });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error creating service request', error: err.message });
  }
});


// ✅ List of requests
router.get('/list', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT sr.request_id, sr.branch_id, b.branch_name, c.category_name
      FROM service_request sr
      JOIN branch_detail b ON sr.branch_id = b.branch_id
      LEFT JOIN category_detail c ON NULLIF(sr.category_details, '')::INTEGER = c.category_id
      WHERE sr.current_status = 'Open'
    `);
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Error fetching request list", error: err.message });
  }
});

router.get('/view-dept', async (req, res) => {
  const { auth_id } = req.query;

  try {
    const deptResult = await pool.query(
      `SELECT branch_id, category_id FROM dept_detail WHERE auth_id = $1`,
      [auth_id]
    );

    if (deptResult.rows.length === 0) {
      return res.status(404).json({ message: 'No department mapping found' });
    }

    const branch_id = deptResult.rows[0].branch_id;
    const categoryIds = deptResult.rows.map(row => row.category_id);

    const requestResult = await pool.query(
      `
      SELECT sr.request_id, sr.request_detail, sr.status, sr.created_date,
             c.category_details, sc.sub_category_details
      FROM service_request sr
      JOIN category_detail c ON sr.category_id = c.category_id
      JOIN sub_category_detail sc ON sr.sub_category_id = sc.sub_category_id
      WHERE sr.branch_id = $1
        AND sr.category_id = ANY($2::int[])
      ORDER BY sr.request_id DESC
      `,
      [branch_id, categoryIds]
    );

    res.json(requestResult.rows);
  } catch (error) {
    console.error('Error fetching dept user requests:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ✅ Get all branches
router.get('/branch', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT branch_id, branch_name, branch_address FROM branch_detail ORDER BY branch_name`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching branches:', err.message);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});

// ✅ Add branch with auth
router.post('/add-branch', async (req, res) => {
  const {
    username, password, confirmPassword, authType, branchName, branchAddress,
    state, country, branchCode, primaryPOC, primaryContact, secondaryPOC,
    secondaryContact, mapLocation
  } = req.body;

  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match' });
  }

  try {
    const authInsert = await pool.query(
      `INSERT INTO auth_detail (username, password, auth_type) VALUES ($1, $2, $3) RETURNING auth_id`,
      [username, password, authType]
    );

    const auth_id = authInsert.rows[0].auth_id;

    await pool.query(
      `INSERT INTO branch_detail 
        (auth_id, branch_name, branch_address, state, country, branch_code,
         primary_contact_poc, primary_contact, secondary_contact_poc, secondary_contact, map_location)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [auth_id, branchName, branchAddress, state, country, branchCode,
       primaryPOC, primaryContact, secondaryPOC, secondaryContact, mapLocation]
    );

    res.status(200).json({ success: true, message: 'Branch added successfully' });
  } catch (err) {
    console.error('Error adding branch:', err.message);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ✅ Get all categories
router.get('/category', async (req, res) => {
  try {
    const result = await pool.query('SELECT category_id, category_name FROM category_detail ORDER BY category_name');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ message: 'Server error while fetching categories', error: err.message });
  }
});

// ✅ Get all sub-categories
router.get('/sub-category', async (req, res) => {
  try {
    const result = await pool.query('SELECT sub_category_id, sub_category_name, category_id FROM sub_category_detail ORDER BY category_id, sub_category_name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching sub-categories', error: err.message });
  }
});

// ✅ Get sub-categories for a category
router.get('/category/sub-categories/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const result = await pool.query(
      'SELECT sub_category_id, sub_category_name FROM sub_category_detail WHERE category_id = $1',
      [categoryId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching sub-categories', error: err.message });
  }
});

// ✅ Dashboard counts
router.get('/dashboard-counts', async (req, res) => {
  const { role, branch_id } = req.query;

  try {
    let query;
    let values = [];

    if (role?.toLowerCase().includes("branch") && branch_id) {
      query = `
        SELECT 
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE current_status = 'Open') AS open,
          COUNT(*) FILTER (WHERE current_status = 'In-Progress') AS in_progress,
          COUNT(*) FILTER (WHERE current_status = 'Closed') AS closed
        FROM service_request
        WHERE branch_id = $1
      `;
      values = [parseInt(branch_id)];
    } else {
      query = `
        SELECT 
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE current_status = 'Open') AS open,
          COUNT(*) FILTER (WHERE current_status = 'In-Progress') AS in_progress,
          COUNT(*) FILTER (WHERE current_status = 'Closed') AS closed
        FROM service_request
      `;
    }

    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Dashboard count error:", err);
    res.status(500).json({ message: 'Error fetching dashboard counts', error: err.message });
  }
});

router.get('/dashboard-counts-dept', async (req, res) => {
  try {
    const { department_id, branch_id } = req.query;

    const query = `
      SELECT 
        COUNT(*) FILTER (WHERE sr.current_status IS NOT NULL) AS total_requests,
        COUNT(*) FILTER (WHERE sr.current_status = 'Open') AS open_requests,
        COUNT(*) FILTER (WHERE sr.current_status = 'In-Progress') AS in_progress_requests,
        COUNT(*) FILTER (WHERE sr.current_status = 'Closed') AS closed_requests
      FROM service_request sr
      LEFT JOIN category_detail cd ON NULLIF(sr.category_details, '')::INTEGER = cd.category_id
      INNER JOIN dept_detail dd ON dd.category_id = cd.category_id AND dd.auth_id::text = $1
      WHERE sr.branch_id = $2
    `;

    const result = await pool.query(query, [department_id, branch_id]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error in /dashboard-counts-dept:", err.message);
    res.status(500).json({ success: false, message: 'Error fetching counts', error: err.message });
  }
});

// ✅ Update request status with optional additional info
router.put('/update-status/:id', async (req, res) => {
  const requestId = parseInt(req.params.id);
  const { status, additional_info } = req.body;

  try {
    // Update the request's status
    const result = await pool.query(
      `UPDATE service_request 
       SET current_status = $1, 
           response_detail = $2, 
           modified_date = CURRENT_DATE 
       WHERE request_id = $3 
       RETURNING is_critical`,
      [status, additional_info, requestId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    const isCritical = result.rows[0].is_critical;

    let criticalCounts = null;

    // If it's a critical request, get updated counts by current_status
    if (isCritical) {
      const countResult = await pool.query(
        `SELECT current_status, COUNT(*) AS count
         FROM service_request
         WHERE is_critical = true
         GROUP BY current_status`
      );

      // Convert to object format: { Open: 2, Closed: 5, ... }
      criticalCounts = {};
      countResult.rows.forEach(row => {
        criticalCounts[row.current_status] = parseInt(row.count);
      });
    }

    res.json({
      message: 'Status updated successfully.',
      isCritical,
      criticalCounts: isCritical ? criticalCounts : undefined
    });

  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ message: 'Failed to update request status.' });
  }
});

// ✅ Update request
router.put('/:id', upload.single('document'), async (req, res) => {
  const { id } = req.params;
  const { categoryDetails, subCategoryDetails, responseDetail, requestDetail, current_status } = req.body;
  const modifiedDate = new Date().toISOString().split('T')[0];

  try {
    let documentPath = null;
    if (req.file) documentPath = req.file.filename;

    let query = `UPDATE service_request SET `;
    const values = [];
    let index = 1;

    if (categoryDetails) {
      query += `category_details = $${index++}, `;
      values.push(categoryDetails);
    }
    if (subCategoryDetails) {
      query += `sub_category_details = $${index++}, `;
      values.push(subCategoryDetails);
    }
    if (responseDetail) {
      query += `response_detail = $${index++}, `;
      values.push(responseDetail);
    }
    if (requestDetail) {
      query += `request_detail = $${index++}, `;
      values.push(requestDetail);
    }
    if (current_status) {
      query += `current_status = $${index++}, `;
      values.push(current_status);
    }
    if (documentPath) {
      query += `document_path = $${index++}, `;
      values.push(documentPath);
    }

    query += `modified_date = $${index++} WHERE request_id = $${index} RETURNING *`;
    values.push(modifiedDate, id);

    const result = await pool.query(query, values);

    if (result.rows.length === 0) return res.status(404).json({ message: 'Request not found' });
    res.json({ success: true, message: 'Request updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating request', error: err.message });
  }
});

// ✅ Upload and close
router.post('/upload/:id', upload.array('documents'), async (req, res) => {
  const { id } = req.params;
  const { responseDetail } = req.body;

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "No files uploaded." });
  }

  try {
    const filenames = req.files.map(file => file.filename).join(',');
    const modifiedDate = new Date().toISOString().split('T')[0];

    await pool.query(
      `UPDATE service_request
       SET document_path = $1,
           current_status = 'Closed',
           modified_date = $2,
           response_detail = $3
       WHERE request_id = $4`,
      [filenames, modifiedDate, responseDetail, id]
    );

    res.json({ success: true, message: "Files uploaded and request closed." });
  } catch (err) {
    res.status(500).json({ message: "Error uploading files", error: err.message });
  }
});

// ✅ Get request by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`SELECT * FROM service_request WHERE request_id = $1`, [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Request not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error fetching request", error: err.message });
  }
});

// ✅ Update only response detail
router.put('/response/:id', async (req, res) => {
  const { id } = req.params;
  const { responseDetail } = req.body;
  const modifiedDate = new Date().toISOString().split('T')[0];

  try {
    const result = await pool.query(
      `UPDATE service_request SET response_detail = $1, modified_date = $2 WHERE request_id = $3 RETURNING *`,
      [responseDetail, modifiedDate, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Request not found' });
    res.json({ success: true, message: 'Response updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating response', error: err.message });
  }
});

// ✅ Report status counts
router.get('/report/status-counts', async (req, res) => {
  try {
    const { from_date, to_date } = req.query;

    let query = `
      SELECT current_status, COUNT(*) as count
      FROM service_request
      WHERE 1=1
    `;
    const values = [];
    let index = 1;

    if (from_date) {
      query += ` AND request_date >= $${index++}`;
      values.push(from_date);
    }

    if (to_date) {
      query += ` AND request_date <= $${index++}`;
      values.push(to_date);
    }

    query += ` GROUP BY current_status`;

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching status counts', error: err.message });
  }
});


module.exports = router;
