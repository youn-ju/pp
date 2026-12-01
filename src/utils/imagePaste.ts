/**
 * Compresses/converts an uploaded or pasted image File/Blob into a clean Data URL
 * suitable for localStorage persistence without blowing past storage quotas.
 */
export async function readAndCompressImageFile(file: Blob): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('이미지 데이터를 읽을 수 없습니다.'));
    };
    reader.onerror = () => reject(new Error('이미지 파일을 읽는 중 오류가 발생했습니다.'));
    reader.readAsDataURL(file);
  });

  // Skip canvas re-encoding for small files (< 220KB) or SVGs
  if (file.type === 'image/svg+xml' || rawDataUrl.length < 300_000) {
    return rawDataUrl;
  }

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1280;
      const maxHeight = 960;
      let { width, height } = img;

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      try {
        const compressed = canvas.toDataURL('image/webp', 0.84);
        if (compressed && compressed.startsWith('data:image/')) {
          resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        }
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function extractImageFileFromClipboard(data: DataTransfer | null): File | null {
  if (!data) return null;

  if (data.items) {
    for (let i = 0; i < data.items.length; i++) {
      const item = data.items[i];
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) return file;
      }
    }
  }

  if (data.files && data.files.length > 0) {
    for (let i = 0; i < data.files.length; i++) {
      if (data.files[i].type.startsWith('image/')) {
        return data.files[i];
      }
    }
  }

  return null;
}

export function isLikelyImageUrl(text: string): boolean {
  const trimmed = text.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  );
}
