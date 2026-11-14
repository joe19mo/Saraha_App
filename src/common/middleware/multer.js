import multer from "multer";
import path from "path";
import fs from "fs";


const allowedMimeTypes = {
  image: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  document: ["application/pdf", "application/msword"],
  video: ["video/mp4", "video/mpeg"],
};

/**
 * fileFilter factory
 * @param {"image"|"document"|"video"|string[]} allowed
 */
export const fileFilter = (allowed = "image") => {
  const mimeList = Array.isArray(allowed)
    ? allowed
    : allowedMimeTypes[allowed] ?? [];

  return (req, file, cb) => {
    if (mimeList.includes(file.mimetype)) {
      cb(null, true); // ✅ accept
    } else {
      cb(
        new Error(
          `Invalid file type "${file.mimetype}". Allowed: ${mimeList.join(", ")}`,
          { cause: 400 }
        ),
        false 
      );
    }
  };
};



/**
 * diskUpload factory
 * @param {string} [folder="general"]  
 * @param {"image"|"document"|"video"|string[]} [allowed="image"]
 */
export const diskUpload = ({ folder = "general", allowed = "image" } = {}) => {

  const uploadPath = path.resolve(`uploads/${folder}`);
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      
      const ext = path.extname(file.originalname);
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
      cb(null, uniqueName);
    },
  });

  return multer({ storage, fileFilter: fileFilter(allowed) });
};


/**
 * memoryUpload factory
 * @param {"image"|"document"|"video"|string[]} [allowed="image"]
 */
export const memoryUpload = ({ allowed = "image" } = {}) => {
  const storage = multer.memoryStorage();
  return multer({ storage, fileFilter: fileFilter(allowed) });
};
