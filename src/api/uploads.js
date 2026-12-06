import axios from 'axios';
import client from './client';

// Direct-to-Cloudinary upload: 1) get a signed policy from our backend, 2) POST the file straight to
// Cloudinary, 3) ask our backend to verify + register the asset. The backend never sees the raw file.
export async function uploadMedia({ uri, fileName, mimeType, purpose, resourceType = 'image', onProgress }) {
  const { data } = await client.post('/uploads/sign', { purpose, resourceType });
  const { uploadUrl, apiKey, signature, params } = data.data;
  const form = new FormData();
  form.append('file', { uri, name: fileName || 'upload', type: mimeType || 'application/octet-stream' });
  form.append('api_key', apiKey);
  form.append('signature', signature);
  Object.entries(params).forEach(([k, v]) => form.append(k, String(v)));
  const cloudRes = await axios.post(uploadUrl, form, { headers: { 'Content-Type': 'multipart/form-data' }, onUploadProgress: (e) => onProgress?.(e.loaded / (e.total || 1)) });
  const confirmed = await client.post('/uploads/confirm', { publicId: cloudRes.data.public_id, purpose, resourceType });
  return confirmed.data.data; // { id, url, thumbnailUrl, ... }
}
