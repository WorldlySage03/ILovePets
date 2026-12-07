const MAX_FILE_BYTES = 5 * 1024 * 1024;

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('Please choose an image file (JPG, PNG, or WebP).'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('Image must be 5 MB or smaller.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('This file is not a valid image.'));
      img.onload = () => resolve(img);
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function drawResizedCanvas(img, maxSize) {
  const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Resize an image file and return a compressed JPEG data URL.
 */
export async function resizeImage(file, maxSize = 1200, quality = 0.82) {
  const img = await loadImageElement(file);
  const canvas = drawResizedCanvas(img, maxSize);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Resize an image file and return a compressed JPEG Blob for upload.
 */
export async function resizeImageToBlob(file, maxSize = 1200, quality = 0.82) {
  const img = await loadImageElement(file);
  const canvas = drawResizedCanvas(img, maxSize);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not process the image.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      quality
    );
  });
}
