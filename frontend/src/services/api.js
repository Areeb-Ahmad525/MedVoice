/**
 * MedVoice API Client Service
 * Connects the React frontend to the FastAPI backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const ANALYZE_TIMEOUT_MS = 60000; // Gemini can take 5-15 seconds; allow generous headroom

/**
 * Sends a medicine packaging photo to POST /api/analyze.
 * ONE request returns the English + Urdu result and the reference-list verification.
 *
 * Always throws an Error whose .message is safe to show to the user.
 * error.code: NETWORK_ERROR | TIMEOUT | or the backend's error_code (e.g. LABEL_NOT_READABLE)
 * error.status: HTTP status when the server answered with an error
 *
 * @param {File|Blob} file
 * @returns {Promise<{ success: boolean, data: object, image: object, verification: object }>}
 */
export async function analyzeMedicineImage(file) {
  if (!(file instanceof Blob)) {
    throw new Error('Please choose a medicine photo first.');
  }

  const formData = new FormData();
  formData.append('file', file, file.name || 'medicine.jpg');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ANALYZE_TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
  } catch (err) {
    const timedOut = err?.name === 'AbortError';
    const error = new Error(
      timedOut
        ? 'The server took too long to answer. Please try again.'
        : 'Cannot reach the MedVoice server. Please check that the backend is running.'
    );
    error.code = timedOut ? 'TIMEOUT' : 'NETWORK_ERROR';
    throw error;
  } finally {
    clearTimeout(timer);
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(result?.message || `Server responded with status ${response.status}`);
    error.status = response.status;
    error.code = result?.error_code || 'ANALYZE_FAILED';
    throw error;
  }

  return result;
}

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

/**
 * Synthesizes Urdu medicine information into MP3 audio via the FastAPI Edge TTS endpoint.
 *
 * @param {string} text - Urdu text to synthesize
 * @param {string} [voice='ur-PK-UzmaNeural'] - Edge TTS voice name
 * @param {AbortSignal} [signal] - Optional abort signal for cancellation
 * @returns {Promise<Blob>} Audio blob with type 'audio/mpeg'
 */
export async function fetchUrduTTS(text, voice = 'ur-PK-UzmaNeural', signal = null) {
  if (!text || typeof text !== 'string' || !text.trim()) {
    throw new Error('No text provided for speech synthesis.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/tts/urdu`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
      },
      body: JSON.stringify({ text: text.trim(), voice }),
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      const abortErr = new Error('Audio generation was canceled.');
      abortErr.code = 'ABORTED';
      throw abortErr;
    }
    const netErr = new Error('Cannot reach the MedVoice speech service. Please ensure the backend is running.');
    netErr.code = 'NETWORK_ERROR';
    throw netErr;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const msg = errorData?.detail || `Speech service returned status ${response.status}`;
    const error = new Error(msg);
    error.status = response.status;
    error.code = 'TTS_FAILED';
    throw error;
  }

  return await response.blob();
}
