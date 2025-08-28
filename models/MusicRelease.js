import mongoose from "mongoose";

const musicReleaseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  releaseDate: { type: Date, required: true },
  coverImage: { type: String },
  audioPreviewUrl: { type: String },
});

export default mongoose.model("MusicRelease", musicReleaseSchema);
