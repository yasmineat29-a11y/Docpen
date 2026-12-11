let docText = '';
let startX = 0;
let startY = 0;
let mode = null;
let baseIndex = 0;
let currentIndex = 0;

const output = document.getElementById('handwriting-output');
const notebook = document.getElementById('notebook');
const uploadInput = document.getElementById('doc-upload');
const sampleBtn = document.getElementById('sample-btn');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

const SAMPLE_ARABIC_DOC = `مقدمة المستند
مرحباً بك في دفتر المستندات العربي بنظام RTL.

الفصل الأول: القراءة التفاعلية
عند السحب بإصبعك من اليمين إلى اليسار داخل الدفتر، يظهر النص تدريجياً حرفاً بحرف وكأنه يُكتب أمامك.
وإذا سحبت عمودياً إلى الأعلى أو الأسفل، يمكنك تصفح الأسطر الظاهرة بحرية.

الفصل الثاني: البحث السريع
اكتب أي كلمة مثل "التفاعلية" أو "الفصل" في خانة البحث ثم اضغط "انتقال" للوصول مباشرة إلى موضعها في المستند.`;

function setDocumentText(rawText) {
  docText = (rawText || '').replace(/\r\n/g, '\n').trim();
  currentIndex = 0;
  baseIndex = 0;
  output.textContent = '';
  notebook.scrollTop = 0;
}

function extractTextFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      if (/\.(html?|doc)$/i.test(file.name) || file.type === 'text/html') {
        const temp = document.createElement('div');
        temp.innerHTML = content;
        resolve(temp.innerText || temp.textContent || '');
      } else {
        resolve(content);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, 'utf-8');
  });
}

uploadInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  try {
    const text = await extractTextFromFile(file);
    setDocumentText(text);
    alert('تم تحميل المستند! اسحب من اليمين إلى اليسار لإظهار النص.');
  } catch {
    alert('تعذر قراءة الملف. تأكد من أنه ملف نصي أو مستند متوافق بترميز UTF-8.');
  }
});

sampleBtn.addEventListener('click', () => {
  setDocumentText(SAMPLE_ARABIC_DOC);
  alert('تم تحميل النص التجريبي. اسحب داخل الدفتر الآن.');
});

notebook.addEventListener(
  'touchstart',
  (e) => {
    if (!e.touches.length) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    mode = null;
    baseIndex = currentIndex;
  },
  { passive: false }
);

notebook.addEventListener(
  'touchmove',
  (e) => {
    if (!docText || !e.touches.length) return;

    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;
    const dx = currentX - startX;
    const dy = currentY - startY;

    if (!mode) {
      if (Math.abs(dx) > Math.abs(dy) + 10) {
        mode = 'reveal';
      } else if (Math.abs(dy) > 10) {
        mode = 'navigate';
      }
    }

    if (mode === 'reveal') {
      e.preventDefault();

      // في RTL السحب من اليمين إلى اليسار يجعل dx سالباً، لذا نستخدم -dx
      const revealSpeed = 10;
      const deltaIndex = Math.floor(-dx / revealSpeed);

      currentIndex = Math.max(0, Math.min(baseIndex + deltaIndex, docText.length));
      output.textContent = docText.substring(0, currentIndex);
      notebook.scrollTop = notebook.scrollHeight;
    }
  },
  { passive: false }
);

notebook.addEventListener('touchend', () => {
  mode = null;
});

searchBtn.addEventListener('click', () => {
  const searchTerm = searchInput.value.trim();

  if (!docText) {
    alert('يرجى رفع مستند أو تحميل النص التجريبي أولاً.');
    return;
  }

  if (!searchTerm) return;

  const index = docText.toLowerCase().indexOf(searchTerm.toLowerCase());

  if (index !== -1) {
    currentIndex = index + searchTerm.length;
    baseIndex = currentIndex;
    output.textContent = docText.substring(0, currentIndex);
    notebook.scrollTop = notebook.scrollHeight;

    searchInput.style.borderColor = '#16a34a';
    setTimeout(() => {
      searchInput.style.borderColor = '';
    }, 1000);
  } else {
    alert('لم يتم العثور على الكلمة!');
    searchInput.style.borderColor = '#dc2626';
  }
});
