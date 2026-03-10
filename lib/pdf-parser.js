// PDF text extraction using pdf.js
import * as pdfjsLib from 'pdfjs-dist';

// Set worker path
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
}

// Extract text from PDF file
export async function extractTextFromPDF(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const textContent = [];
    const numPages = pdf.numPages;

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();

      const pageText = content.items
        .map(item => item.str)
        .join(' ');

      textContent.push({
        page: pageNum,
        text: pageText
      });
    }

    return {
      success: true,
      text: textContent.map(p => p.text).join('\n\n'),
      pages: textContent,
      numPages
    };
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Extract text from specific page
export async function extractTextFromPDFPage(file, pageNum) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const text = content.items
      .map(item => item.str)
      .join(' ');

    return {
      success: true,
      text
    };
  } catch (error) {
    console.error('Error extracting text from PDF page:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Convert PDF page to image (for OCR or preview)
export async function pdfPageToImage(file, pageNum, scale = 1.5) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
      canvasContext: context,
      viewport: viewport
    }).promise;

    return {
      success: true,
      dataUrl: canvas.toDataURL('image/png')
    };
  } catch (error) {
    console.error('Error converting PDF to image:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Get PDF metadata
export async function getPDFMetadata(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    const metadata = await pdf.getMetadata();

    return {
      success: true,
      numPages: pdf.numPages,
      info: metadata.info,
      metadata: metadata.metadata
    };
  } catch (error) {
    console.error('Error getting PDF metadata:', error);
    return {
      success: false,
      error: error.message
    };
  }
}
