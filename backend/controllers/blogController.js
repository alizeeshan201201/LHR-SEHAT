const Blog = require("../models/Blog");

exports.getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json({ success: true, blogs });
  } catch (err) {
    console.error("Get blogs error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.createBlog = async (req, res) => {
  try {
    const tags = req.body.tags
      ? req.body.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    const blog = await Blog.create({
      title: req.body.title,
      category: req.body.category,
      shortDescription: req.body.shortDescription,
      content: req.body.content,
      tags,
      isPublished: req.body.isPublished === "true" || req.body.isPublished === true,
      coverImage: req.file ? `/uploads/blogs/${req.file.filename}` : "",
      author: req.user._id,
      authorName: req.user.name || "LhrSehat Admin",
    });

    res.status(201).json({ success: true, blog });
  } catch (err) {
    console.error("Create blog error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateBlog = async (req, res) => {
  try {
    const update = {
      title: req.body.title,
      category: req.body.category,
      shortDescription: req.body.shortDescription,
      content: req.body.content,
    };

    if (req.body.tags !== undefined) {
      update.tags = req.body.tags
        ? req.body.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];
    }

    if (req.body.isPublished !== undefined) {
      update.isPublished =
        req.body.isPublished === "true" || req.body.isPublished === true;
    }

    if (req.file) {
      update.coverImage = `/uploads/blogs/${req.file.filename}`;
    }

    const blog = await Blog.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!blog) return res.status(404).json({ message: "Blog not found" });

    res.json({ success: true, blog });
  } catch (err) {
    console.error("Update blog error:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json({ success: true, message: "Blog deleted" });
  } catch (err) {
    console.error("Delete blog error:", err);
    res.status(500).json({ message: err.message });
  }
};