const el = id => document.getElementById(id);
const input = el('page');
const message = el('message');
const canvas = document.querySelector('canvas');
let pdf, pageNumber = 1, textView = false, revision = 0, task;
// Printed page 1 is PDF page 39 in the second-edition CLF-C02 guide.
const printedPageOffset = 38;
const chapterStarts = [1, 13, 29, 45, 65, 81, 119, 137, 159, 183, 199, 221, 245];
const params = new URLSearchParams(location.search);
function readingRange(chapter) {
  if (chapter === 'intro') return {first:25, last:38, offset:0, title:'Introduction'};
  const i = Number(chapter);
  if (chapter === null || String(i) !== chapter || !Number.isInteger(i) || i < 0 || i > 12) return null;
  const appendix = i === 12;
  return {
    first: printedPageOffset + (appendix ? 265 : chapterStarts[i]),
    last: printedPageOffset + (appendix ? 272 : chapterStarts[i + 1] - 1),
    offset: printedPageOffset,
    title: appendix ? 'Appendix B' : 'Chapter ' + (i + 1)
  };
}
const book = params.get('book');
const bookTitles = new Map([
  ['roadmap','Certification Roadmap'],
  ['money-psychology','The Psychology of Money'],
  ['atomic-habits','Atomic Habits'],
  ['rich','I Will Teach You to Be Rich'],
  ['financial-diet','The Financial Diet']
]);
let range = readingRange(params.get('chapter'));
let zoomPercent = 100;
function setZoom(percent) {
  zoomPercent = Math.max(50, Math.min(200, percent));
  el('pages').style.setProperty('--zoom', zoomPercent / 100);
  el('zoom-value').textContent = zoomPercent + '%';
  el('zoom-out').disabled = zoomPercent === 50;
  el('zoom-in').disabled = zoomPercent === 200;
}
async function show(number, resetPosition = true) {
  const current = ++revision;
  task?.cancel();
  pageNumber = Math.min(range.last, Math.max(range.first, Math.trunc(Number(number)) || range.first));
  input.value = pageNumber - range.offset;
  el('prev').disabled = pageNumber === range.first;
  el('next').disabled = pageNumber === range.last;
  message.textContent = 'Loading page…';
  try {
    const page = await pdf.getPage(pageNumber);
    if (current !== revision) return;
    if (textView) {
      const content = await page.getTextContent();
      if (current !== revision) return;
      el('text').textContent = content.items.map(item => (item.str || '') + (item.hasEOL ? '\n' : ' ')).join('');
    } else {
      const viewport = page.getViewport({scale: 2 * Math.max(1, zoomPercent / 100)});
      const buffer = document.createElement('canvas');
      buffer.width = Math.ceil(viewport.width);
      buffer.height = Math.ceil(viewport.height);
      task = page.render({canvas: buffer, viewport});
      await task.promise;
      if (current !== revision) return;
      canvas.width = buffer.width;
      canvas.height = buffer.height;
      canvas.getContext('2d').drawImage(buffer, 0, 0);
    }
    canvas.style.display = textView ? 'none' : 'block';
    el('text').hidden = !textView;
    message.textContent = '';
    if (book) {
      try { localStorage.setItem('finance-page-' + book, String(pageNumber)); } catch {}
    }
    if (resetPosition) el('pages').scrollTo(0,0);
  } catch (err) {
    if (current === revision) fallback();
  }
}
function fallback() {
  message.textContent = 'Unable to display this reading. Close the reader and reopen it from the study section.';
}
try {
  if (book ? !bookTitles.has(book) : !range) throw new Error('Unknown reading');
  const lib = await import('./vendor/pdfjs/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.mjs';
  pdf = await lib.getDocument({url:book ? 'reading/' + book + '.pdf' : 'reading/clf-c02.pdf',standardFontDataUrl:'./vendor/pdfjs/standard_fonts/',isEvalSupported:false}).promise;
  let initialPage = params.get('page');
  if (book) {
    document.title = bookTitles.get(book);
    range = {first:1, last:pdf.numPages, offset:0, title:document.title};
    try { initialPage = localStorage.getItem('finance-page-' + book); } catch {}
  }
  const preferredZoom = Number(params.get('zoom'));
  setZoom([50,75,100,125,150,175,200].includes(preferredZoom) ? preferredZoom : 100);
  function changeZoom(delta) {
    setZoom(zoomPercent + delta);
    if (!textView) show(pageNumber, false);
  }
  el('zoom-out').onclick = () => changeZoom(-25);
  el('zoom-in').onclick = () => changeZoom(25);
  if (range.last > pdf.numPages) throw new Error('Guide does not contain this reading');
  input.min = range.first - range.offset;
  input.max = range.last - range.offset;
  el('total').textContent = range.title + ' · pages ' + input.min + '–' + input.max;
  input.disabled = el('mode').disabled = false;
  el('prev').onclick = () => show(pageNumber - 1);
  el('next').onclick = () => show(pageNumber + 1);
  input.onchange = () => show(input.valueAsNumber + range.offset);
  el('mode').onclick = () => {
    textView = !textView;
    el('mode').textContent = textView ? 'Page view' : 'Text view';
    show(pageNumber);
  };
  await show(initialPage);
} catch { fallback(); }
