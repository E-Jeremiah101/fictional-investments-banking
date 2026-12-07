import multer from "multer";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error("Upload a JPG, PNG, or WEBP profile photo.");
      error.statusCode = 400;
      callback(error);
      return;
    }

    callback(null, true);
  },
});

export const uploadProfilePhoto = (req, res, next) => {
  upload.single("photo")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    const statusCode =
      error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
        ? 413
        : error.statusCode || 400;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 413
          ? "Profile photo must be 5 MB or smaller."
          : error.message || "Unable to process the profile photo.",
    });
  });
};
