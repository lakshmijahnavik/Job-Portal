require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const passportConfig = require("./lib/passportConfig");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/jobPortal";
const port = Number(process.env.PORT) || 4444;
const isProduction = process.env.NODE_ENV === "production";
const uploadsRoot = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "public"));
const clientOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

mongoose.set("strictQuery", true);
mongoose.set("sanitizeFilter", true);
let server;
let shuttingDown = false;

// initialising directories
for (const directory of [uploadsRoot, path.join(uploadsRoot, "resume"), path.join(uploadsRoot, "profile")]) {
  fs.mkdirSync(directory, { recursive: true });
}

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));

// Setting up middlewares
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if ((!isProduction && clientOrigins.length === 0) || clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(passportConfig.initialize());

app.get("/health", (req, res) => {
  const ready = mongoose.connection.readyState === 1 && !shuttingDown;
  res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});

// Routing
app.use("/auth", require("./routes/authRoutes"));
app.use("/api", require("./routes/apiRoutes"));
app.use("/upload", require("./routes/uploadRoutes"));
app.use("/host", require("./routes/downloadRoutes"));

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.name === "MulterError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid resource identifier" });
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON payload" });
  console.error("Unhandled request error:", err);
  return res.status(500).json({ message: "Internal server error" });
});

async function start() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected to DB");
  server = app.listen(port, "0.0.0.0", () => console.log(`Server started on port ${port}`));
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received; shutting down`);
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
start().catch((error) => {
  console.error("Unable to start server:", error.message);
  process.exit(1);
});

module.exports = app;
