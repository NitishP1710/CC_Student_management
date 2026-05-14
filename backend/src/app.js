const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const mongoose = require("mongoose");

const studentRoutes = require("./routes/studentRoutes");

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      return res.json({ status: "ok", database: "connected" });
    } else {
      return res
        .status(500)
        .json({ status: "error", database: "disconnected" });
    }
  } catch (error) {
    return res.status(500).json({ status: "error", database: "disconnected" });
  }
});

app.use("/api/students", studentRoutes);

app.use((req, res) => {
  return res.status(404).json({ message: "Route not found." });
});

module.exports = app;
