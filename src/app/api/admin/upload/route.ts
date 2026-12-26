export const dynamic = "force-dynamic";
import { adminRoute, ApiError } from "@/lib/api";
import { getUploadProvider } from "@/lib/upload";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const POST = adminRoute(async (request) => {
  const provider = getUploadProvider();
  if (!provider) throw new ApiError(501, "File uploads are not configured. Paste an image URL instead.");
  const file = (await request.formData()).get("file");
  if (!(file instanceof File) || !ALLOWED.includes(file.type) || file.size > 4 * 1024 * 1024) {
    throw new ApiError(422, "Upload a JPG, PNG, WebP or GIF up to 4 MB");
  }
  return provider.upload(file);
});
