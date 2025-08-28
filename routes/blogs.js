import express from "express";
import auth from "../middlewares/auth.js";
import Blog from "../models/Blog.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find();
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/", auth, upload.single("image"), async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    const blogData = {
      ...req.body,
      image: req.file ? req.file.path : null,
    };
    const blog = new Blog(blogData);
    await blog.save();
    res.json(blog);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.put("/:id", auth, upload.single("image"), async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    const blogData = { ...req.body };
    if (req.file) blogData.image = req.file.path;
    const blog = await Blog.findByIdAndUpdate(req.params.id, blogData, {
      new: true,
    });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.json({ msg: "Blog deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

export default router;
