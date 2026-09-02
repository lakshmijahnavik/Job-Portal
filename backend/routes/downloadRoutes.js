const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const uploadsRoot = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "..", "public"));

const validFileName = (name, extensions) =>
  typeof name === "string" && new RegExp(`^[0-9a-f-]{36}\\.(${extensions})$`, "i").test(name);

router.get("/resume/:file", (req, res) => {
  if (!validFileName(req.params.file, "pdf")) return res.status(404).json({ message: "File not found" });
  const address = path.join(uploadsRoot, "resume", req.params.file);
  fs.access(address, fs.F_OK, (err) => {
    if (err) {
      res.status(404).json({
        message: "File not found",
      });
      return;
    }
    res.type("application/pdf").sendFile(address);
  });
});

router.get("/profile/:file", (req, res) => {
  if (!validFileName(req.params.file, "png|jpg")) return res.status(404).json({ message: "File not found" });
  const address = path.join(uploadsRoot, "profile", req.params.file);
  fs.access(address, fs.F_OK, (err) => {
    if (err) {
      res.status(404).json({
        message: "File not found",
      });
      return;
    }
    res.sendFile(address);
  });
});

module.exports = router;
