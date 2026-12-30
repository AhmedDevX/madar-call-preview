// Hands pdf.js to the app from this site, not a CDN: a call in Egypt should not
// depend on a third party being reachable to show a slide.
import * as pdfjsLib from './pdfjs/pdf.mjs';

globalThis.pdfjsLib = pdfjsLib;
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.mjs', import.meta.url).href;
globalThis.pdfRenderOptions = {
  cMapUrl: new URL('./pdfjs/cmaps/', import.meta.url).href,
  cMapPacked: true,
  standardFontDataUrl: new URL('./pdfjs/standard_fonts/', import.meta.url).href
};
