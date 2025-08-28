import mongoose from "mongoose";

const podcastSchema = new mongoose.Schema({
  title: { type: String, required: true },
  audioUrl: { type: String, required: true },
  description: { type: String },
  category: { type: String },
});

export default mongoose.model("Podcast", podcastSchema);
