// index.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();
require('dotenv').config();


// PostgreSQL pool
const pool = require("./db");

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Middlewares
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// ROUTES
const loginRoute = require("./routes/login");
app.use("/api", loginRoute);

const authRoute = require("./routes/auth");
app.use("/api/auth", authRoute);

const addBranchRoute = require("./routes/addBranch");
app.use("/api/add-branch", addBranchRoute);

const branchRoute = require("./routes/branch");
app.use("/api/branch", branchRoute);

const categoryRoute = require("./routes/category");
app.use("/api/category", categoryRoute);

const serviceRequestRoutes = require("./routes/serviceRequest");
app.use("/api/service-request", serviceRequestRoutes); 

const departmentRoutes = require('./routes/department');
app.use('/api/department', departmentRoutes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
