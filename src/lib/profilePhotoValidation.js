import { compressPhotoForUpload } from "./compressImage";

export const PROFILE_PHOTO_ACCEPT = "image/png,image/jpeg,image/jpg";

const ACCEPTED_PROFILE_PHOTO_TYPES = ["image/jpeg", "image/jpg", "image/png"];

// Photos of any size can be picked: large ones are compressed in the browser
// before upload (and again on the server before storing). This cap only
// catches a photo that could not be compressed at all; it matches the
// server's safety limit.
const MAX_UPLOAD_SIZE = 25 * 1024 * 1024;
const TOO_LARGE_MESSAGE = "This photo could not be processed. Please choose a different photo.";

const checkType = (file, message) =>
  ACCEPTED_PROFILE_PHOTO_TYPES.includes(file.type) ? "" : message;

// Returns { file, error }: the (compressed) file to upload, or an error.
const preparePhoto = async (file, typeMessage) => {
  if (!file) return { file: null, error: "" };

  const typeError = checkType(file, typeMessage);
  if (typeError) return { file: null, error: typeError };

  const readyFile = await compressPhotoForUpload(file);
  if (readyFile.size > MAX_UPLOAD_SIZE) return { file: null, error: TOO_LARGE_MESSAGE };

  return { file: readyFile, error: "" };
};

export const prepareProfilePhotoFile = (file) =>
  preparePhoto(file, "Only JPG, JPEG and PNG profile photos are allowed");

export const prepareGalleryPhotoFile = (file) =>
  preparePhoto(file, "Only JPG, JPEG and PNG photos are allowed");
