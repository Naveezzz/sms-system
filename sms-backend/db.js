const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "sms_project",
  password: "postgres",
  port: 5432,
});

module.exports = pool;
