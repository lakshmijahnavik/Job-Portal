const express = require("express");
const multer = require("multer");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const path = require("path");
const jwtAuth = require("../lib/jwtAuth");

const router = express.Router();
const uploadsRoot = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, "..", "public"));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

const isPdf = (buffer) => buffer && buffer.subarray(0, 5).toString() === "%PDF-";
const isPng = (buffer) => buffer && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
const isJpeg = (buffer) => buffer && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;

const saveUpload = async (directory, filename, buffer) => {
  await fs.promises.writeFile(path.join(uploadsRoot, directory, filename), buffer, { flag: "wx" });
};

router.post("/resume", jwtAuth, upload.single("file"), async (req, res, next) => {
  const { file } = req;
  if (!file || !isPdf(file.buffer)) {
    return res.status(400).json({ message: "Please upload a valid PDF file" });
  }
  try {
    const filename = `${uuidv4()}.pdf`;
    await saveUpload("resume", filename, file.buffer);
    return res.status(201).json({ message: "File uploaded successfully", url: `/host/resume/${filename}` });
  } catch (error) { return next(error); }
});

router.post("/profile", jwtAuth, upload.single("file"), async (req, res, next) => {
  const { file } = req;
  if (!file || (!isPng(file.buffer) && !isJpeg(file.buffer))) {
    return res.status(400).json({ message: "Please upload a valid PNG or JPEG image" });
  }
  try {
    const extension = isPng(file.buffer) ? ".png" : ".jpg";
    const filename = `${uuidv4()}${extension}`;
    await saveUpload("profile", filename, file.buffer);
    return res.status(201).json({ message: "Profile image uploaded successfully", url: `/host/profile/${filename}` });
  } catch (error) { return next(error); }
});

module.exports = router;
