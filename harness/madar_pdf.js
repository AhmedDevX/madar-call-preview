// PDF rendering for the call, on the browser's own PDF engine (pdf.js).
//
// The app asks for one page at a time as an image and draws it in Flutter, so
// the same page renders identically for everyone in the call and the presenter's
// page, zoom and scroll can be broadcast as plain numbers.
//
// Loaded lazily: a call that never opens a document never downloads the 1.7 MB
// engine.
(function () {
  var lib = null;
  var docs = {};
  var renders = 0;

  function asset(path) {
    return new URL(path, document.baseURI).href;
  }

  async function load() {
    if (lib) return lib;
    var mod = await import(asset('pdfjs/pdf.mjs'));
    mod.GlobalWorkerOptions.workerSrc = asset('pdfjs/pdf.worker.mjs');
    lib = mod;
    return mod;
  }

  async function open(url) {
    if (docs[url]) return docs[url].numPages;
    var pdfjs = await load();
    var doc = await pdfjs.getDocument({
      url: url,
      cMapUrl: asset('pdfjs/cmaps/'),
      cMapPacked: true,
      standardFontDataUrl: asset('pdfjs/standard_fonts/')
    }).promise;
    docs[url] = doc;
    return doc.numPages;
  }

  // Renders one page to a JPEG data URL at the requested pixel width.
  async function render(url, pageNumber, width) {
    if (!docs[url]) await open(url);
    var doc = docs[url];
    var page = await doc.getPage(Math.min(Math.max(1, pageNumber), doc.numPages));
    var natural = page.getViewport({ scale: 1 });
    var scale = Math.min(3, Math.max(0.25, width / natural.width));
    var viewport = page.getViewport({ scale: scale });
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    var context = canvas.getContext('2d');
    await page.render({ canvasContext: context, canvas: canvas, viewport: viewport }).promise;
    var data = canvas.toDataURL('image/jpeg', 0.86);
    page.cleanup();
    renders += 1;
    return data;
  }

  function forget(url) {
    delete docs[url];
  }

  window.madarPdf = { open: open, render: render, forget: forget, count: function () { return renders; } };
})();
