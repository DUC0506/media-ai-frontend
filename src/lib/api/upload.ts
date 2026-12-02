import axios from 'axios';

export interface PresignedUploadOptions {
  url: string;
  file: Blob;
  contentType: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/**
 * Uploads a file directly to an S3/MinIO presigned PUT URL.
 * Does NOT attach `Authorization` or cookies so presigned signatures stay intact.
 */
export async function uploadFileToPresignedUrl({
  url,
  file,
  contentType,
  onProgress,
  signal,
}: PresignedUploadOptions): Promise<void> {
  await axios.put(url, file, {
    headers: {
      'Content-Type': contentType,
    },
    withCredentials: false,
    signal,
    onUploadProgress: (event) => {
      if (!onProgress || !event.total) return;
      const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
      onProgress(percent);
    },
  });
}
