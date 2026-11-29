/**
 * MedVoice API Client Service
 * Connects the React frontend to the FastAPI backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Checks if the FastAPI backend service is reachable.
 * @returns {Promise<{ online: boolean, service?: string }>}
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      return { online: true, service: data.service || 'MedVoice Backend' };
    }
    return { online: false };
  } catch (err) {
    return { online: false };
  }
}

/**
 * Uploads a medicine packaging image to the backend for Pillow validation.
 * @param {File|Blob} file - The image file or blob to upload
 * @param {string} [fileName] - Optional filename
 * @returns {Promise<{ success: boolean, message: string, data: object }>}
 */
export async function uploadMedicineImage(file, fileName = 'medicine.jpg') {
  const formData = new FormData();

  // If already a File instance, append directly; if Blob, give it a filename
  if (file instanceof File) {
    formData.append('file', file);
  } else if (file instanceof Blob) {
    formData.append('file', file, fileName);
  } else {
    throw new Error('Invalid file object provided for upload.');
  }

  const response = await fetch(`${API_BASE_URL}/api/upload`, {
    method: 'POST',
    body: formData,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage = result?.message || `Server responded with status ${response.status}`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.code = result?.error_code || 'UPLOAD_FAILED';
    throw error;
  }

  return result;
}
