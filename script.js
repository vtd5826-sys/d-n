const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const fileInfo = document.getElementById("fileInfo");

const targetUrlInput = document.getElementById("targetUrl");
const titleInput = document.getElementById("titleInput");
const subtextInput = document.getElementById("subtextInput");
const socialTypeSelect = document.getElementById("socialType");
const socialUrlInput = document.getElementById("socialUrl");
const thumbInput = document.getElementById("thumbInput");
const pickThumbBtn = document.getElementById("pickThumbBtn");
const thumbFileInput = document.getElementById("thumbFileInput");
const createLinkBtn = document.getElementById("createLinkBtn");

const previewImg = document.getElementById("previewImg");
const previewPlaceholder = document.getElementById("previewPlaceholder");
const platformBadge = document.getElementById("platformBadge");
const previewPlatformText = document.getElementById("previewPlatformText");
const previewDomain = document.getElementById("previewDomain");
const previewTitle = document.getElementById("previewTitle");
const previewSubtext = document.getElementById("previewSubtext");

const resultBox = document.getElementById("resultBox");
const generatedLinkInput = document.getElementById("generatedLinkInput");
const copyLinkBtn = document.getElementById("copyLinkBtn");
const openGateBtn = document.getElementById("openGateBtn");
const resetBtn = document.getElementById("resetBtn");

const gateModal = document.getElementById("gateModal");
const closeGateBtn = document.getElementById("closeGateBtn");
const gateThumb = document.getElementById("gateThumb");
const gateThumbFallback = document.getElementById("gateThumbFallback");
const gatePlatformTag = document.getElementById("gatePlatformTag");
const gateTitle = document.getElementById("gateTitle");
const gateSubtext = document.getElementById("gateSubtext");
const stepActionTitle = document.getElementById("stepActionTitle");
const stepActionSub = document.getElementById("stepActionSub");
const socialActionLink = document.getElementById("socialActionLink");
const timerStatus = document.getElementById("timerStatus");
const timerBadge = document.getElementById("timerBadge");
const unlockTargetBtn = document.getElementById("unlockTargetBtn");

const toast = document.getElementById("toast");

const generatedStore = new Map();
let currentPayload = null;
let countdownInterval = null;
let stepOneDone = false;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.add("hidden"), 2400);
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(1)} ${units[idx]}`;
}

function extractDomain(urlStr) {
  try {
    const parsed = new URL(urlStr);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return socialTypeSelect.value === "youtube" ? "youtube.com" : "tiktok.com";
  }
}

function generateRandomCode(length = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => chars[b % chars.length]).join("");
}

function handleIncomingFile(file) {
  if (!file) return;
  const blobUrl = URL.createObjectURL(file);
  targetUrlInput.value = blobUrl;

  if (!titleInput.value.trim()) {
    titleInput.value = file.name;
  }
  if (!subtextInput.value.trim()) {
    subtextInput.value = `Tệp ${file.name} (${formatBytes(file.size)}) — Mở TikTok/YouTube để lấy link.`;
  }

  fileInfo.textContent = `✓ ${file.name} (${formatBytes(file.size)})`;
  fileInfo.classList.remove("hidden");
  syncPreview();
  showToast(`Đã nhận tệp: ${file.name}`);
}

function syncPreview() {
  const isYT = socialTypeSelect.value === "youtube";
  const titleVal = titleInput.value.trim() || "Text chính sẽ hiển thị tại đây";
  const subtextVal = subtextInput.value.trim() || "Text nhỏ mô tả chi tiết cho người bấm vào link.";
  const thumbVal = thumbInput.value.trim();
  const socialVal = socialUrlInput.value.trim();

  platformBadge.textContent = isYT ? "YOUTUBE" : "TIKTOK";
  platformBadge.className = `platform-pill ${isYT ? "youtube" : "tiktok"}`;
  previewPlatformText.textContent = isYT ? "YouTube / Video YouTube" : "TikTok / Video TikTok";
  previewDomain.textContent = extractDomain(socialVal);
  previewTitle.textContent = titleVal;
  previewSubtext.textContent = subtextVal;

  if (thumbVal) {
    previewImg.src = thumbVal;
    previewImg.classList.remove("hidden");
    previewPlaceholder.classList.add("hidden");
  } else {
    previewImg.src = "";
    previewImg.classList.add("hidden");
    previewPlaceholder.classList.remove("hidden");
  }
}

// Kéo thả tệp vào dropZone
["dragenter", "dragover"].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
});

["dragleave", "drop"].forEach((evt) => {
  dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
  });
});

dropZone.addEventListener("drop", (e) => {
  const dt = e.dataTransfer;
  if (dt && dt.files && dt.files.length > 0) {
    handleIncomingFile(dt.files[0]);
    return;
  }
  const droppedText = dt?.getData("text/uri-list") || dt?.getData("text/plain");
  if (droppedText) {
    targetUrlInput.value = droppedText.trim();
    syncPreview();
    showToast("Đã nhận link thả vào vùng tệp");
  }
});

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fileInput.click();
  }
});

fileInput.addEventListener("change", (e) => {
  if (e.target.files?.[0]) {
    handleIncomingFile(e.target.files[0]);
  }
});

// Chọn ảnh xem trước từ máy
pickThumbBtn.addEventListener("click", () => thumbFileInput.click());
thumbFileInput.addEventListener("change", (e) => {
  const imgFile = e.target.files?.[0];
  if (!imgFile) return;
  const reader = new FileReader();
  reader.onload = () => {
    thumbInput.value = String(reader.result || "");
    syncPreview();
  };
  reader.readAsDataURL(imgFile);
});

previewImg.addEventListener("error", () => {
  previewImg.classList.add("hidden");
  previewPlaceholder.classList.remove("hidden");
});

[titleInput, subtextInput, socialTypeSelect, socialUrlInput, thumbInput].forEach((el) => {
  el.addEventListener("input", syncPreview);
  el.addEventListener("change", syncPreview);
});

// Tạo link mới hoàn toàn
createLinkBtn.addEventListener("click", () => {
  const target = targetUrlInput.value.trim();
  if (!target) {
    showToast("Hãy ném tệp hoặc nhập link đích trước!");
    targetUrlInput.focus();
    return;
  }

  const code = generateRandomCode(9);
  const payload = {
    code,
    targetUrl: target,
    title: titleInput.value.trim() || "Liên kết đã mở khóa",
    subtext: subtextInput.value.trim() || "Xem video/kênh để nhận liên kết đích",
    socialType: socialTypeSelect.value,
    socialUrl: socialUrlInput.value.trim() || (socialTypeSelect.value === "youtube" ? "https://youtube.com" : "https://tiktok.com"),
    thumb: thumbInput.value.trim()
  };

  generatedStore.set(code, payload);
  currentPayload = payload;

  const baseHref = window.location.href.split("#")[0].split("?")[0];
  const newLink = `${baseHref}?s=${code}#gate`;
  generatedLinkInput.value = newLink;
  resultBox.classList.remove("hidden");
  showToast(`Đã tạo link mới: ${code}`);
});

copyLinkBtn.addEventListener("click", async () => {
  if (!generatedLinkInput.value) return;
  try {
    await navigator.clipboard.writeText(generatedLinkInput.value);
    showToast("Đã copy link mới");
  } catch {
    generatedLinkInput.select();
    document.execCommand("copy");
    showToast("Đã copy link mới");
  }
});

// Mở luồng Gate giống Link4Sub
function startCountdown() {
  clearInterval(countdownInterval);
  let seconds = 5;
  timerBadge.classList.remove("ready");
  timerBadge.textContent = `${seconds}s`;
  timerStatus.textContent = `Đang mở khóa link đích sau ${seconds} giây...`;
  unlockTargetBtn.disabled = true;
  unlockTargetBtn.textContent = `Vui lòng đợi (${seconds}s)`;

  countdownInterval = setInterval(() => {
    seconds -= 1;
    if (seconds > 0) {
      timerBadge.textContent = `${seconds}s`;
      timerStatus.textContent = `Đang mở khóa link đích sau ${seconds} giây...`;
      unlockTargetBtn.textContent = `Vui lòng đợi (${seconds}s)`;
    } else {
      clearInterval(countdownInterval);
      timerBadge.textContent = "MỞ KHÓA";
      timerBadge.classList.add("ready");
      timerStatus.textContent = "Đã hoàn tất! Bạn có thể lấy link đích ngay.";
      unlockTargetBtn.disabled = false;
      unlockTargetBtn.textContent = "Lấy Link Đích Ngay";
    }
  }, 1000);
}

function openGate(data) {
  if (!data) return;
  currentPayload = data;
  stepOneDone = false;
  clearInterval(countdownInterval);

  const isYT = data.socialType === "youtube";
  gatePlatformTag.textContent = isYT ? "YOUTUBE" : "TIKTOK";
  gateTitle.textContent = data.title;
  gateSubtext.textContent = data.subtext;

  if (data.thumb) {
    gateThumb.src = data.thumb;
    gateThumb.classList.remove("hidden");
    gateThumbFallback.classList.add("hidden");
  } else {
    gateThumb.src = "";
    gateThumb.classList.add("hidden");
    gateThumbFallback.classList.remove("hidden");
  }

  stepActionTitle.textContent = isYT ? "Mở / Xem YouTube" : "Mở / Xem TikTok";
  stepActionSub.textContent = `Bấm mở link ${isYT ? "YouTube" : "TikTok"}, sau đó quay lại trang này`;
  socialActionLink.href = data.socialUrl;

  timerBadge.textContent = "CHỜ BƯỚC 1";
  timerBadge.classList.remove("ready");
  timerStatus.textContent = "Hoàn tất bước 1 để bắt đầu đếm ngược mở khóa";
  unlockTargetBtn.disabled = true;
  unlockTargetBtn.textContent = "Lấy Link Đích (Đang khóa)";

  gateModal.classList.remove("hidden");
}

socialActionLink.addEventListener("click", () => {
  if (!stepOneDone) {
    stepOneDone = true;
    startCountdown();
  }
});

unlockTargetBtn.addEventListener("click", () => {
  if (!currentPayload || unlockTargetBtn.disabled) return;
  window.open(currentPayload.targetUrl, "_blank", "noopener,noreferrer");
});

openGateBtn.addEventListener("click", () => {
  if (currentPayload) openGate(currentPayload);
});

closeGateBtn.addEventListener("click", () => {
  clearInterval(countdownInterval);
  gateModal.classList.add("hidden");
});

resetBtn.addEventListener("click", () => {
  resultBox.classList.add("hidden");
  generatedLinkInput.value = "";
  fileInput.value = "";
  fileInfo.classList.add("hidden");
  targetUrlInput.value = "";
  titleInput.value = "";
  subtextInput.value = "";
  thumbInput.value = "";
  syncPreview();
});

// Tự mở Gate nếu mở trực tiếp link có ?s=CODE
window.addEventListener("DOMContentLoaded", () => {
  syncPreview();
  const params = new URLSearchParams(window.location.search);
  const code = params.get("s");
  if (code && generatedStore.has(code)) {
    openGate(generatedStore.get(code));
  }
});
