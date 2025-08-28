import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// CORS configuration to allow only frontend URL
app.use(
  cors({
    origin: "https://music-event-srmk.onrender.com",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true, // if you want to send cookies
  })
);

app.use(express.json());
app.use("/uploads", express.static("uploads"));

mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use("/api/auth", (await import("./routes/auth.js")).default);
app.use("/api/events", (await import("./routes/events.js")).default);
app.use("/api/tickets", (await import("./routes/tickets.js")).default);
app.use("/api/blogs", (await import("./routes/blogs.js")).default);
app.use("/api/podcasts", (await import("./routes/podcasts.js")).default);
app.use("/api/musics", (await import("./routes/music.js")).default);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
