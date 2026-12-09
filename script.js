

let lang = 'ar';

const langButton = document.getElementById('lang');

function setLang(value) {
  lang = value;

  document.body.classList.toggle('en', value === 'en');
  document.documentElement.lang = value;
  document.documentElement.dir = value === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-ar][data-en]').forEach(el => {
    el.innerHTML = el.dataset[value];
  });

  document.querySelectorAll('[data-placeholder-ar][data-placeholder-en]').forEach(el => {
    el.placeholder = el.dataset[`placeholder${value === 'ar' ? 'Ar' : 'En'}`];
  });

  if (langButton) {
    langButton.textContent = value === 'ar' ? 'EN' : 'عربي';
  }
}

langButton?.addEventListener('click', () => {
  setLang(lang === 'ar' ? 'en' : 'ar');
});

setLang('ar');

// MOBILE MENU
const menu = document.getElementById("menu");
const nav = document.getElementById("nav");

menu?.addEventListener("click", () => {
  nav.classList.toggle("open");
});

nav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

// YEAR
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();


// VOICE RECORDER
const startBtn = document.getElementById("startRecord");
const stopBtn = document.getElementById("stopRecord");
const timer = document.getElementById("recordTimer");
const fileInput = document.getElementById("voiceFile");
const preview = document.getElementById("voicePreview");
const sendBtn = document.getElementById("sendVoice");
const voiceForm = document.getElementById("voiceForm");
const statusText = document.getElementById("voiceStatus");

let recorder;
let stream;
let chunks = [];
let seconds = 0;
let timerInterval;
let previewURL;

function setStatus(message) {
  statusText.textContent = message;
}

function resetPreview() {
  if (previewURL) URL.revokeObjectURL(previewURL);
  previewURL = null;
  preview.removeAttribute("src");
  preview.hidden = true;
  sendBtn.disabled = true;
}

function showRecording(blob) {
  if (blob.size > 8 * 1024 * 1024) {
    fileInput.value = "";
    resetPreview();
    setStatus("حجم التسجيل كبير. جرّب تسجيلاً أقصر.");
    return;
  }

  const extension = blob.type.includes("mp4") ? "m4a" :
                    blob.type.includes("ogg") ? "ogg" : "webm";

  const file = new File(
    [blob],
    `bofouz-voice-${Date.now()}.${extension}`,
    { type: blob.type || "audio/webm" }
  );

  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;

  previewURL = URL.createObjectURL(blob);
  preview.src = previewURL;
  preview.hidden = false;
  sendBtn.disabled = false;

  setStatus("تم التسجيل. استمع للمقطع قبل الإرسال.");
}

fileInput?.addEventListener("change", () => {
  resetPreview();

  const file = fileInput.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("audio/")) {
    fileInput.value = "";
    setStatus("الرجاء اختيار ملف صوتي.");
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    fileInput.value = "";
    setStatus("حجم الملف يجب ألا يتجاوز 8 ميجابايت.");
    return;
  }

  previewURL = URL.createObjectURL(file);
  preview.src = previewURL;
  preview.hidden = false;
  sendBtn.disabled = false;
  setStatus("تم اختيار الملف. يمكنك الاستماع إليه قبل الإرسال.");
});

startBtn?.addEventListener("click", async () => {
  try {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setStatus("المتصفح لا يدعم التسجيل المباشر. استخدم اختيار ملف صوتي.");
      return;
    }

    resetPreview();
    fileInput.value = "";
    chunks = [];

    stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const mimeType = [
      "audio/webm;codecs=opus",
      "audio/mp4",
      "audio/ogg;codecs=opus"
    ].find(type => MediaRecorder.isTypeSupported(type));

    recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined
    );

    recorder.ondataavailable = event => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, {
        type: recorder.mimeType || "audio/webm"
      });

      showRecording(blob);
      stream?.getTracks().forEach(track => track.stop());
      stream = null;
    };

    recorder.start();

    seconds = 0;
    timer.textContent = "00:00";
    startBtn.disabled = true;
    stopBtn.disabled = false;
    setStatus("جاري التسجيل...");

    timerInterval = setInterval(() => {
      seconds++;
      timer.textContent =
        `00:${String(seconds).padStart(2, "0")}`;

      if (seconds >= 60) stopRecording();
    }, 1000);

  } catch (error) {
    setStatus("تعذر تشغيل المايكروفون. تأكد من السماح باستخدامه.");
  }
});

function stopRecording() {
  clearInterval(timerInterval);

  if (recorder && recorder.state !== "inactive") {
    recorder.stop();
  }

  startBtn.disabled = false;
  stopBtn.disabled = true;
}

stopBtn?.addEventListener("click", stopRecording);

voiceForm?.addEventListener("submit", event => {
  if (!fileInput.files?.length) {
    event.preventDefault();
    setStatus("سجّل صوتك أو اختر ملفاً صوتياً أولاً.");
    return;
  }

  if (!voiceForm.reportValidity()) {
    event.preventDefault();
    return;
  }

  sendBtn.disabled = true;
  setStatus("جاري إرسال التسجيل...");
});

.testimonials-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.testimonial-card {
  background: #111315;
  color: #f7f5ed;
  padding: 28px;
  border: 1px solid #333;
  border-radius: 14px;
}

.testimonial-stars {
  color: #f5dc00;
  font-size: 25px;
  margin-bottom: 18px;
}

.testimonial-quote {
  line-height: 2;
  font-size: 16px;
  margin-bottom: 24px;
}

.testimonial-author {
  display: flex;
  flex-direction: column;
  gap: 7px;
  border-top: 1px solid #444;
  padding-top: 16px;
  text-align: right;
}

.testimonial-author strong {
  color: #f5dc00;
}

.testimonial-author span {
  color: #aaa;
  font-size: 13px;
}

.testimonial-long details {
  margin: 15px 0 24px;
}

.testimonial-long summary {
  color: #f5dc00;
  cursor: pointer;
  font-weight: bold;
  padding: 10px 0;
}

.full-testimonial {
  line-height: 2;
  font-size: 14px;
  color: #ddd;
}

.full-testimonial p {
  margin-bottom: 14px;
}

@media (max-width: 700px) {
  .testimonials-grid {
    grid-template-columns: 1fr;
  }
}

/* TRUSTED PARTNERS */
.trusted-section {
  padding: 90px 7%;
  background: var(--paper);
  text-align: center;
}

.trusted-section .section-heading {
  margin-bottom: 45px;
}

.trusted-section .eyebrow {
  color: #8a7600;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 3px;
}

.trusted-section .section-heading h2 {
  font-size: clamp(30px, 4vw, 48px);
  margin: 12px 0;
  color: var(--ink);
}

.trusted-section .section-heading p {
  color: var(--muted);
}

.trusted-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  max-width: 1150px;
  margin: auto;
}

.trusted-card {
  background: #fff;
  border: 1px solid #e9e6dc;
  border-radius: 16px;
  min-height: 210px;
  padding: 28px 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 13px;
  transition: transform .25s ease, border-color .25s ease;
}

.trusted-card:hover {
  transform: translateY(-5px);
  border-color: var(--yellow);
}

.trusted-card img {
  width: 100%;
  max-width: 175px;
  height: 90px;
  object-fit: contain;
}

.trusted-card h3 {
  font-size: 16px;
  color: var(--ink);
  margin: 0;
}

.trusted-card span {
  font-size: 9px;
  letter-spacing: 1px;
  color: var(--muted);
}

@media (max-width: 850px) {
  .trusted-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .trusted-section {
    padding: 65px 5%;
  }

  .trusted-grid {
    gap: 10px;
  }

  .trusted-card {
    min-height: 175px;
    padding: 18px 8px;
  }

  .trusted-card img {
    max-width: 135px;
    height: 75px;
  }

  .trusted-card h3 {
    font-size: 13px;
  }

  .trusted-card span {
    font-size: 8px;
  }
}

