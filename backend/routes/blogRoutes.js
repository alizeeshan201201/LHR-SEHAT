// backend/routes/blogRoutes.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  getBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
} = require("../controllers/blogController");

const auth = require("../middleware/auth"); // 👈 your existing auth middleware

// Ensure upload folder exists
const uploadDir = "uploads/blogs";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, `blog-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

router.get("/blogs", auth, getBlogs);
router.post("/blogs", auth, upload.single("coverImage"), createBlog);
router.put("/blogs/:id", auth, upload.single("coverImage"), updateBlog);
router.delete("/blogs/:id", auth, deleteBlog);

module.exports = router;