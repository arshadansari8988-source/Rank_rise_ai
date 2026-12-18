const MAX_PAGES = 20;
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.78;
const MIN_TEXT_PER_PAGE = 50;

const SUPPORTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

function canvasToBase64Jpeg(canvas, quality = JPEG_QUALITY) {
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  return dataUrl.split(',')[1];
}

function drawScaledToCanvas(sourceWidth, sourceHeight, drawFn) {
  const longest = Math.max(sourceWidth, sourceHeight);
  const scale = longest > MAX_DIMENSION ? MAX_DIMENSION / longest : 1;
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  return canvasToBase64Jpeg(canvas);
}

async function readImageFile(file, onProgress) {
  onProgress?.('Preparing image...');
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const base64 = drawScaledToCanvas(img.naturalWidth, img.naturalHeight, (ctx, w, h) => {
          ctx.drawImage(img, 0, 0, w, h);
        });
        URL.revokeObjectURL(url);
        resolve({
          text: '',
          images: [{ data: base64, mimeType: 'image/jpeg', page: 1 }],
          method: 'ocr',
          pageCount: 1,
          warnings: [],
        });
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(new Error('Could not process this image. Please try another file.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image. Please try a JPG or PNG file.'));
    };
    img.src = url;
  });
}

async function readPdfFile(file, onProgress) {
  onProgress?.('Loading PDF reader...');
  const [pdfjsLib, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const totalPages = pdf.numPages;
  const pagesToRead = Math.min(totalPages, MAX_PAGES);
  const warnings = [];

  if (totalPages > MAX_PAGES) {
    warnings.push(`Only the first ${MAX_PAGES} pages were read (out of ${totalPages}).`);
  }

  const textParts = [];
  const images = [];

  for (let p = 1; p <= pagesToRead; p++) {
    onProgress?.(`Reading page ${p} of ${pagesToRead}...`);
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ').trim();

    if (pageText.length >= MIN_TEXT_PER_PAGE) {
      textParts.push(`--- Page ${p} ---\n${pageText}`);
    } else {
      // Scanned or handwritten page: render to canvas for OCR
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport }).promise;

      const base64 = drawScaledToCanvas(canvas.width, canvas.height, (scaledCtx, w, h) => {
        scaledCtx.drawImage(canvas, 0, 0, w, h);
      });
      images.push({ data: base64, mimeType: 'image/jpeg', page: p });
    }
  }

  const method = images.length > 0 && textParts.length > 0
    ? 'mixed'
    : images.length > 0
    ? 'ocr'
    : 'text';

  return {
    text: textParts.join('\n\n'),
    images,
    method,
    pageCount: pagesToRead,
    warnings,
  };
}

export async function readNotesFile(file, { onProgress } = {}) {
  if (!file) {
    throw new Error('No file selected.');
  }

  const name = (file.name || '').toLowerCase();
  const type = (file.type || '').toLowerCase();

  if (type === 'text/plain' || name.endsWith('.txt') || name.endsWith('.md')) {
    onProgress?.('Reading text file...');
    const text = await file.text();
    return {
      text,
      images: [],
      method: 'text',
      pageCount: 1,
      warnings: [],
    };
  }

  if (type === 'application/pdf' || name.endsWith('.pdf')) {
    return readPdfFile(file, onProgress);
  }

  if (SUPPORTED_IMAGE_TYPES.has(type) || /\.(png|jpe?g|webp)$/i.test(name)) {
    return readImageFile(file, onProgress);
  }

  throw new Error('Unsupported file type. Please upload a PDF, image (JPG/PNG), or text (.txt/.md) file.');
}
