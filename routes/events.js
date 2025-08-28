import express from "express";
import auth from "../middlewares/auth.js";
import Event from "../models/Event.js";
import upload from "../middlewares/upload.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.post("/", auth, upload.single("posterImage"), async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    const eventData = {
      ...req.body,
      posterImage: req.file ? req.file.path : null,
      availableTickets: req.body.totalTickets,
    };
    const event = new Event(eventData);
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.put("/:id", auth, upload.single("posterImage"), async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    const eventData = { ...req.body };
    if (req.file) eventData.posterImage = req.file.path;
    const event = await Event.findByIdAndUpdate(req.params.id, eventData, {
      new: true,
    });
    res.json(event);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ msg: "Access denied" });
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.json({ msg: "Event deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

export default router;
