const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env"), override: true });
module.exports = {
  schema: "./src/db/schema.js",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "express_drizzle_db",
    ...(process.env.DB_LOCAL_SSL === "true" ? { ssl: { rejectUnauthorized: false } } : {})
  }
};
