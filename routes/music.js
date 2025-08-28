import express from "express";
import auth from "../middlewares/auth.js";
import MusicRelease from "../models/MusicRelease.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const musicReleases = await MusicRelease.find();
    res.json(musicReleases);
  } catch (err) {
    console.error("Error fetching music releases:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

router.post(
  "/",
  auth,
  upload.fields([{ name: "coverImage" }, { name: "audioPreview" }]),
  async (req, res) => {
    if (req.user.role !== "admin")
      return res.status(403).json({ msg: "Access denied" });
    try {
      console.log("Request body:", req.body);
      console.log("Request files:", req.files);
      const musicData = {
        title: req.body.title,
        artist: req.body.artist,
        releaseDate: req.body.releaseDate,
        coverImage: req.files.coverImage ? req.files.coverImage[0].path : null,
        audioPreviewUrl: req.files.audioPreview
          ? req.files.audioPreview[0].path
          : null,
      };
      const musicRelease = new MusicRelease(musicData);
      await musicRelease.save();
      res.json(musicRelease);
    } catch (err) {
      console.error("Error creating music release:", err);
      res.status(500).json({ msg: "Server error: " + err.message });
    }
  }
);

router.put(
  "/:id",
  auth,
  upload.fields([{ name: "coverImage" }, { name: "audioPreview" }]),
  async (req, res) => {
    if (req.user.role !== "admin")
      return res.status(403).json({ msg: "Access denied" });
    try {
      const musicData = { ...req.body };
      if (req.files.coverImage)
        musicData.coverImage = req.files.coverImage[0].path;
      if (req.files.audioPreview)
        musicData.audioPreviewUrl = req.files.audioPreview[0].path;
      const musicRelease = await MusicRelease.findByIdAndUpdate(
        req.params.id,
        musicData,
        { new: true }
      );
      res.json(musicRelease);
    } catch (err) {
      console.error("Error updating music release:", err);
      res.status(500).json({ msg: "Server error: " + err.message });
    }
  }
);

router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    await MusicRelease.findByIdAndDelete(req.params.id);
    res.json({ msg: "Music release deleted" });
  } catch (err) {
    console.error("Error deleting music release:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

export default router;
