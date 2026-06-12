// Compressione immagini lato client: ridimensiona e comprime in JPEG base64
// finché il risultato non scende sotto la soglia (default 200KB).
// Usato dal form prodotto del CMS prima dell'invio al server.

const MAX_BYTES = 200 * 1024; // 200KB
const MAX_LATO = 1000; // px lato massimo

export async function comprimiImmagine(file: File): Promise<string> {
  const dataUrl = await leggiFile(file);
  const img = await caricaImmagine(dataUrl);

  // Ridimensiona mantenendo le proporzioni.
  let { width, height } = img;
  if (width > MAX_LATO || height > MAX_LATO) {
    const scala = MAX_LATO / Math.max(width, height);
    width = Math.round(width * scala);
    height = Math.round(height * scala);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, width, height);

  // Riduce progressivamente la qualità finché si rientra nella soglia.
  let qualita = 0.9;
  let risultato = canvas.toDataURL("image/jpeg", qualita);
  while (stimaBytes(risultato) > MAX_BYTES && qualita > 0.3) {
    qualita -= 0.1;
    risultato = canvas.toDataURL("image/jpeg", qualita);
  }
  return risultato;
}

function leggiFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function caricaImmagine(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Stima la dimensione in byte di una data URL base64.
function stimaBytes(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] ?? "";
  return Math.ceil((base64.length * 3) / 4);
}
