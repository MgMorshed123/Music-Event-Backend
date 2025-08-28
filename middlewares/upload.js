import multer from "multer";
import path from "path";

// Set up storage for uploaded files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Ensure this directory exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter to allow specific image and audio types
const fileFilter = (req, file, cb) => {
  console.log("File details:", {
    originalname: file.originalname,
    mimetype: file.mimetype,
    ext: path.extname(file.originalname).toLowerCase(),
  });

  const allowedExts = /\.(jpe?g|png|webp|mp3|wav|m4a)$/i;
  const allowedMimes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "audio/mpeg",
    "audio/wav",
    "audio/mp4",
  ];

  const extname = allowedExts.test(path.extname(file.originalname));
  const mimetype = allowedMimes.includes(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  }
  const error = new Error(
    "Only images (jpg, jpeg, png, webp) and audio (mp3, wav, m4a) are allowed"
  );
  cb(error);
};

// Configure Multer
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// Error-handling middleware for Multer errors
export const multerErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ msg: `Multer error: ${err.message}` });
  } else if (err) {
    return res.status(400).json({ msg: err.message });
  }
  next();
};

export default upload;
