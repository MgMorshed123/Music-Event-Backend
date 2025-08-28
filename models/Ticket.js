import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true,
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  quantity: { type: Number, required: true },
  status: { type: String, default: "confirmed" },
  confirmationCode: { type: String, required: true },
});

export default mongoose.model("Ticket", ticketSchema);
