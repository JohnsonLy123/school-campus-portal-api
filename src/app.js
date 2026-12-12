require("dotenv").config();
const express = require("express");
const apiRoutes = require("./routes/api");

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});
app.use("/api", apiRoutes);

app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ error: "Record with that unique value already exists" });
  }
  if (err.name === "SequelizeValidationError" || err.name === "SequelizeForeignKeyConstraintError") {
    return res.status(400).json({ error: err.message });
  }

  res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
});

module.exports = app;
