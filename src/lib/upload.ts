/**
 * Pluggable upload handler. To enable uploads, implement this interface
 * (Vercel Blob, Cloudinary, ...) and return it from getUploadProvider().
 * Never write to the local filesystem: it is read-only on Vercel.
 */
export interface UploadProvider {
  upload(file: File): Promise<{ url: string }>;
}

export function getUploadProvider(): UploadProvider | null {
  return null;
}
