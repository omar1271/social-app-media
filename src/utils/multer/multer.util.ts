import multer from "multer";
import type { FileFilterCallback } from "multer";
import type { Request } from "express";
import appError from "../../common/errors/app.error";

// File Filter
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png"];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new appError("Invalid image format. Allowed formats: jpeg, png", 400)
    );
  }
  cb(null, true);
};

const uploader = () => {
  return multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
      fileSize: MAX_FILE_SIZE,
    },
  });
};

export default uploader;
