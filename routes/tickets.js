import express from "express";
import Stripe from "stripe";
import auth from "../middlewares/auth.js";
import Event from "../models/Event.js";
import Ticket from "../models/Ticket.js";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import mongoose from "mongoose";
import crypto from "crypto";

const router = express.Router();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

router.post("/create-payment-intent", auth, async (req, res) => {
  const { eventId, quantity } = req.body;
  console.log(eventId, quantity);
  try {
    const event = await Event.findById(eventId);
    if (!event || event.availableTickets < quantity)
      return res.status(400).json({ msg: "Tickets not available" });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: event.ticketPrice * quantity * 100, // in cents
      currency: "usd",
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
    console.log(err);
  }
});

router.post("/confirm", auth, async (req, res) => {
  const { eventId, quantity, paymentId } = req.body;

  // Validate input
  if (!eventId || !quantity || !paymentId) {
    return res.status(400).json({ msg: "Missing required fields" });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ msg: "Invalid quantity" });
  }

  try {
    // Start a MongoDB transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Find event
      const event = await Event.findById(eventId).session(session);
      if (!event) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ msg: "Event not found" });
      }

      // Check ticket availability
      if (quantity > event.availableTickets) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ msg: "Not enough tickets available" });
      }

      // Update available tickets
      event.availableTickets -= quantity;
      await event.save({ session });

      // Generate unique confirmation code
      const confirmationCode = crypto
        .randomBytes(6)
        .toString("hex")
        .toUpperCase();

      // Create ticket
      const ticket = new Ticket({
        eventId,
        userId: req.user.id,
        quantity,
        confirmationCode,
      });
      await ticket.save({ session });

      // Find user for email
      const user = await User.findById(req.user.id).session(session);
      if (!user || !user.email) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ msg: "User email not found" });
      }

      // Send confirmation email
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS, // Consider OAuth2 or App Password
        },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "🎟️ Ticket Confirmation",
        text: `Your ticket code: ${confirmationCode} for event: ${event.name}`, // fallback for clients not supporting HTML
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <h2 style="color: #4CAF50;">Ticket Confirmation</h2>
            <p>Thank you for booking your ticket!</p>
            <div style="padding: 15px; border: 1px solid #ddd; border-radius: 8px; background: #f9f9f9; margin: 20px 0;">
              <p><strong>Event:</strong> ${event.name}</p>
              <p><strong>Ticket Code:</strong> <span style="color: #4CAF50; font-size: 18px;">${confirmationCode}</span></p>
            </div>
            <p>We look forward to seeing you at the event 🎶</p>
            <p style="margin-top: 30px; font-size: 12px; color: #777;">If you did not book this ticket, please ignore this email.</p>
          </div>
        `,
      });

      // Commit transaction
      await session.commitTransaction();
      session.endSession();

      return res.status(200).json({ msg: "Booking confirmed", ticket });
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      throw err;
    }
  } catch (err) {
    console.error("Error confirming booking:", err); // Use proper logging in production
    return res.status(500).json({ msg: "Server error" });
  }
});

export default router;
