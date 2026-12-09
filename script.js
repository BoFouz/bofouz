
// =====================================
// BOFOUZ WEBSITE - MAIN JAVASCRIPT
// =====================================

// LANGUAGE
let lang = "ar";

const langButton = document.getElementById("lang");

function setLang(value) {
  lang = value;

  document.body.classList.toggle("en", value === "en");
  document.documentElement.lang = value;
  document.documentElement.dir = value === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-ar][data-en]").forEach(el => {
    el.innerHTML = el.dataset[value];
  });

  document.querySelectorAll(
    "[data-placeholder-ar][data-placeholder-en]"
  ).forEach(el => {
    el.placeholder = value === "ar"
      ? el.dataset.placeholderAr
      : el.dataset.placeholderEn;
  });

  if (langButton) {
    langButton.textContent = value === "ar" ? "EN" : "عربي";
  }
}

langButton?.addEventListener("click", () => {
  setLang(lang === "ar" ? "en" : "ar");
});

setLang("ar");


// =====================================
// MOBILE MENU
// =====================================

const menu = document.getElementById("menu");
const nav = document.getElementById("nav");

menu?.addEventListener("click", () => {
  nav?.classList.toggle("open");
});

nav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
  });
});


// =====================================
// FOOTER YEAR
// =====================================

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}


// =====================================
// VOICE RECORDER
// =====================================

const startBtn = document.getElementById("startRecord");
const stopBtn = document.getElementById("stopRecord");
const timer = document.getElementById("recordTimer");
const fileInput = document.getElementById("voiceFile");
const preview = document.getElementById("voicePreview");
const sendBtn = document.getElementById("sendVoice");
const voiceForm = document.getElementById("voiceForm");
const statusText = document.getElementById("voiceStatus");

let recorder = null;
let stream = null;
let chunks = [];
let seconds = 0;
let timerInterval = null;
let previewURL = null;

function setStatus(arMessage, enMessage = arMessage) {
  if (statusText) {
    statusText.textContent =
      lang === "ar" ? arMessage : enMessage;
  }
}

function updateTimer() {
  if (!timer) return;

  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  timer.textContent =
    `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function resetPreview() {
  if (previewURL) {
    URL.revokeObjectURL(previewURL);
    previewURL = null;
  }

  if (preview) {
    preview.removeAttribute("src");
    preview.hidden = true;
  }

  if (sendBtn) sendBtn.disabled = true;
}

function showRecording(blob) {
  if (blob.size > 8 * 1024 * 1024) {
    if (fileInput) fileInput.value = "";

    resetPreview();

    setStatus(
      "حجم التسجيل كبير. جرّب تسجيلاً أقصر.",
      "Recording is too large. Please try a shorter recording."
    );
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

  if (fileInput) {
    fileInput.files = transfer.files;
  }

  previewURL = URL.createObjectURL(blob);

  if (preview) {
    preview.src = previewURL;
    preview.hidden = false;
  }

  if (sendBtn) sendBtn.disabled = false;

  setStatus(
    "تم التسجيل. استمع للمقطع قبل الإرسال.",
    "Recording complete. Listen before sending."
  );
}


// =====================================
// AUDIO FILE UPLOAD
// =====================================

fileInput?.addEventListener("change", () => {
  resetPreview();

  const file = fileInput.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("audio/")) {
    fileInput.value = "";

    setStatus(
      "الرجاء اختيار ملف صوتي.",
      "Please select an audio file."
    );
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    fileInput.value = "";

    setStatus(
      "حجم الملف يجب ألا يتجاوز 8 ميجابايت.",
      "File size must not exceed 8 MB."
    );
    return;
  }

  previewURL = URL.createObjectURL(file);

  if (preview) {
    preview.src = previewURL;
    preview.hidden = false;
  }

  if (sendBtn) sendBtn.disabled = false;

  setStatus(
    "تم اختيار الملف. يمكنك الاستماع إليه قبل الإرسال.",
    "File selected. You can listen before sending."
  );
});


// =====================================
// START RECORDING
// =====================================

startBtn?.addEventListener("click", async () => {
  try {
    if (
      !navigator.mediaDevices?.getUserMedia ||
      !window.MediaRecorder
    ) {
      setStatus(
        "المتصفح لا يدعم التسجيل المباشر. استخدم اختيار ملف صوتي.",
        "Your browser does not support recording. Please upload an audio file."
      );
      return;
    }

    resetPreview();

    if (fileInput) fileInput.value = "";

    chunks = [];

    stream = await navigator.mediaDevices.getUserMedia({
      audio: true
    });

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
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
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
    updateTimer();

    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;

    setStatus(
      "جاري التسجيل...",
      "Recording in progress..."
    );

    timerInterval = setInterval(() => {
      seconds++;
      updateTimer();

      if (seconds >= 60) {
        stopRecording();
      }
    }, 1000);

  } catch (error) {
    setStatus(
      "تعذر تشغيل المايكروفون. تأكد من السماح باستخدامه.",
      "Could not access the microphone. Please allow microphone access."
    );
  }
});


// =====================================
// STOP RECORDING
// =====================================

function stopRecording() {
  clearInterval(timerInterval);

  if (recorder && recorder.state !== "inactive") {
    recorder.stop();
  }

  if (startBtn) startBtn.disabled = false;
  if (stopBtn) stopBtn.disabled = true;
}

stopBtn?.addEventListener("click", stopRecording);


// =====================================
// SEND VOICE RECORDING
// =====================================

voiceForm?.addEventListener("submit", event => {
  if (!fileInput?.files?.length) {
    event.preventDefault();

    setStatus(
      "سجّل صوتك أو اختر ملفاً صوتياً أولاً.",
      "Please record your voice or choose an audio file first."
    );
    return;
  }

  if (!voiceForm.reportValidity()) {
    event.preventDefault();
    return;
  }

  if (sendBtn) sendBtn.disabled = true;

  setStatus(
    "جاري إرسال التسجيل...",
    "Sending your recording..."
  );
});
