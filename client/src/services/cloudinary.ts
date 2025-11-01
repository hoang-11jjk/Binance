import {
  CLOUDINARY_DEFAULT_FOLDER,
  CLOUDINARY_UPLOAD_PRESET,
  CLOUDINARY_UPLOAD_URL,
} from "../config/cloudinary";

export interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
  [key: string]: unknown;
}

export const uploadImageToCloudinary = async (
  file: File,
  folder: string = CLOUDINARY_DEFAULT_FOLDER
): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  if (folder) {
    formData.append("folder", folder);
  }

  const response = await fetch(CLOUDINARY_UPLOAD_URL, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Unable to upload the image to Cloudinary. Please try again.");
  }

  const data = (await response.json()) as CloudinaryUploadResponse;

  if (!data.secure_url) {
    throw new Error("Cloudinary khong tra ve duong dan hinh anh hop le.");
  }

  return data.secure_url;
};
