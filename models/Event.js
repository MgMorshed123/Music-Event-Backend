import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true },
  time: { type: String, required: true },
  description: { type: String, required: true },
  posterImage: { type: String },
  ticketPrice: { type: Number, required: true },
  totalTickets: { type: Number, required: true },
  availableTickets: { type: Number, required: true },
  artistLineup: [{ type: String }],
});

export default mongoose.model("Event", eventSchema);
