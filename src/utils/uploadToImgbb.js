import axios from "axios";

export const IMGBB_UPLOAD_URL = "https://api.imgbb.com/1/upload";
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

/** Human-readable file size used in the preview metadata. */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validate a file before uploading.
 * Throws a user-facing Error when the file cannot be accepted.
 */
export function validateImageFile(file) {
  if (!(file instanceof File)) {
    throw new Error("Choose an image file to upload.");
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error(
      "Unsupported file type. Please choose a JPG, PNG, WebP, or GIF image.",
    );
  }
  if (file.size === 0) {
    throw new Error("That image file is empty. Please choose another file.");
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error(
      `Image is too large (${formatFileSize(file.size)}). Maximum size is ${formatFileSize(MAX_IMAGE_SIZE_BYTES)}.`,
    );
  }
}

/** Extract the most useful message ImgBB returned, if any. */
function getImgbbErrorMessage(error) {
  const data = error?.response?.data;
  const message = data?.error?.message ?? data?.error ?? data?.message;
  return typeof message === "string" ? message.trim() : "";
}

/**
 * Upload an image to ImgBB and return the URLs needed by the registration.
 * The file is sent as multipart/form-data; axios sets the boundary header.
 */
export async function uploadToImgbb(file) {
  validateImageFile(file);

  const apiKey = (import.meta.env.VITE_IMGBB_API_KEY || "").trim();
  if (!apiKey) {
    throw new Error(
      "Image uploads are not configured. Add VITE_IMGBB_API_KEY to your environment, or submit without a screenshot.",
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  let response;
  try {
    response = await axios.post(
      `${IMGBB_UPLOAD_URL}?key=${encodeURIComponent(apiKey)}`,
      formData,
    );
  } catch (error) {
    const apiMessage = getImgbbErrorMessage(error);
    if (apiMessage) {
      throw new Error(`ImgBB rejected the upload: ${apiMessage}`);
    }
    if (error?.response) {
      throw new Error(
        "ImgBB could not process this image. Please try a different file.",
      );
    }
    throw new Error(
      "Could not reach ImgBB. Check your internet connection and try again.",
    );
  }

  const payload = response?.data;
  if (payload?.success === false) {
    throw new Error(
      getImgbbErrorMessage({ response }) ||
        "ImgBB could not upload this image. Please try again.",
    );
  }

  const url = payload?.data?.url;
  const displayUrl = payload?.data?.display_url || url;
  const deleteUrl = payload?.data?.delete_url || "";

  if (!url) {
    throw new Error("ImgBB did not return an image URL. Please try again.");
  }

  return { url, displayUrl, deleteUrl };
}
