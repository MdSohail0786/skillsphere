const cloudinary = require("cloudinary");

const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const createStorage = (folder, resourceType = "auto") => {
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `skillsphere/${folder}`,
      resource_type: resourceType,
      allowed_formats: [
        "jpg",
        "jpeg",
        "png",
        "gif",
        "webp",
        "pdf",
        "mp4",
        "mov",
      ],
    },
  });
};

const uploadSingle = (folder, fieldName = "file") => {
  const storage = createStorage(folder);
  return multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }).single(
    fieldName,
  );
};

const uploadMultiple = (folder, fieldName = "files", maxCount = 10) => {
  const storage = createStorage(folder);
  return multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }).array(
    fieldName,
    maxCount,
  );
};

const deleteFile = async (publicId) => {
  return await cloudinary.uploader.destroy(publicId);
};

module.exports = { cloudinary, uploadSingle, uploadMultiple, deleteFile };
