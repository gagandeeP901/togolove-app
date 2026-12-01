const MAX_SIDE = 1600;

export async function compressImage(
  uri: string,
  _width: number,
  _height: number,
): Promise<{ uri: string; width: number; height: number }> {
  const img = new window.Image();
  img.src = uri;
  await img.decode();

  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const scale = Math.min(1, MAX_SIDE / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");
  ctx.drawImage(img, 0, 0, w, h);

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.8),
  );
  if (!blob) throw new Error("JPEG encoding failed");

  return { uri: URL.createObjectURL(blob), width: w, height: h };
}
