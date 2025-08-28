import express from "express";
import auth from "../middlewares/auth.js";
import Podcast from "../models/Podcasts.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const podcasts = await Podcast.find();
    res.json(podcasts);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/", auth, upload.single("audio"), async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    const podcastData = {
      ...req.body,
      audioUrl: req.file ? req.file.path : null,
    };
    const podcast = new Podcast(podcastData);
    await podcast.save();
    res.json(podcast);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.put("/:id", auth, upload.single("audio"), async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    const podcastData = { ...req.body };
    if (req.file) podcastData.audioUrl = req.file.path;
    const podcast = await Podcast.findByIdAndUpdate(
      req.params.id,
      podcastData,
      { new: true }
    );
    res.json(podcast);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    await Podcast.findByIdAndDelete(req.params.id);
    res.json({ msg: "Podcast deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

export default router;
