const creatorView = document.getElementById("creatorView");
const standaloneView = document.getElementById("standaloneView");

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const fileBadge = document.getElementById("fileBadge");

const targetInput = document.getElementById("targetInput");
const titleInput = document.getElementById("titleInput");
const subtextInput = document.getElementById("subtextInput");
const platformSelect = document.getElementById("platformSelect");
const socialInput = document.getElementById("socialInput");
const thumbInput = document.getElementById("thumbInput");
const chooseThumbBtn = document.getElementById("chooseThumbBtn");
const thumbFileInput = document.getElementById("thumbFileInput");
const generateBtn = document.getElementById("generateBtn");

const previewImage = document.getElementById("previewImage");
const previewEmpty = document.getElementById("previewEmpty");
const previewTag = document.getElementById("previewTag");
const previewPlatformLabel = document.getElementById("previewPlatformLabel");
const previewHost = document.getElementById("previewHost");
const previewTitleText = document.getElementById("previewTitleText");
const previewSubtextText = document.getElementById("previewSubtextText");

const outputBox = document.getElementById("outputBox");
const outputLinkInput = document.getElementById("outputLinkInput");
const copyBtn = document.getElementById("copyBtn");
const openNewTabLink = document.getElementById("openNewTabLink");
const newOneBtn = document.getElementById("newOneBtn");

const standalonePlatform = document.getElementById("standalonePlatform");
const backToCreatorLink = document.getElementById("backToCreatorLink");
const standaloneImg = document.getElementById("standaloneImg");
const standaloneNoImg = document.getElementById("standaloneNoImg");
const standaloneTitle = document.getElementById("standaloneTitle");
const standaloneSubtext = document.getElementById("standaloneSubtext");
const taskTitle = document.getElementById("taskTitle");
const taskDesc = document.getElementById("taskDesc");
const taskExternalBtn = document.getElementById("taskExternalBtn");
const statusText = document.getElementById("statusText");
const countdownText = document.getElementById("countdownText");
const claimTargetBtn = document.getElementById("claimTargetBtn");

const toast = document.getElementById("toast");

function notify(msg) {
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(notify._timer);
  notify._timer = setTimeout(() => toast.classList.add("hidden"), 2200);
}

function formatSize(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function getHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return platformSelect.value === "youtube" ? "youtube.com" : "tiktok.com";
  }
}

function makeSlug(len = 10) {
  const pool = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => pool[b % pool.length]).join("");
}

function encodePayload(obj) {
  const jsonStr = JSON.stringify(obj);
  const utf8Bytes = new TextEncoder().encode(jsonStr);
  let binary = "";
  utf8Bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodePayload(token) {
  try {
    const padded = token.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(token.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function applyFile(file) {
  if (!file) return;
  targetInput.value = URL.createObjectURL(file);
  if (!titleInput.value.trim()) titleInput.value = file.name;
  if (!subtextInput.value.trim()) {
    subtextInput.value = `${file.name} (${formatSize(file.size)})`;
  }
  fileBadge.textContent = `${file.name} • ${formatSize(file.size)}`;
  fileBadge.classList.remove("hidden");
  updatePreview();
  notify("Đã nhận tệp");
}

function updatePreview() {
  const isYT = platformSelect.value === "youtube";
  previewTag.textContent = isYT ? "YOUTUBE" : "TIKTOK";
  previewTag.className = `pill ${isYT ? "youtube" : "tiktok"}`;
  previewPlatformLabel.textContent = isYT ? "YouTube / Video YouTube" : "TikTok / Video TikTok";
  previewHost.textContent = getHost(socialInput.value.trim());
  previewTitleText.textContent = titleInput.value.trim() || "Text chính";
  previewSubtextText.textContent = subtextInput.value.trim() || "Text nhỏ";

  const imgSrc = thumbInput.value.trim();
  if (imgSrc) {
    previewImage.src = imgSrc;
    previewImage.classList.remove("hidden");
    previewEmpty.classList.add("hidden");
  } else {
    previewImage.src = "";
    previewImage.classList.add("hidden");
    previewEmpty.classList.remove("hidden");
  }
}

["dragenter", "dragover"].forEach((ev) => {
  dropZone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((ev) => {
  dropZone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
  });
});

dropZone.addEventListener("drop", (e) => {
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) {
    applyFile(files[0]);
    return;
  }
  const uri = e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain");
  if (uri) {
    targetInput.value = uri.trim();
    updatePreview();
    notify("Đã nhận liên kết");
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
  if (e.target.files?.[0]) applyFile(e.target.files[0]);
});

chooseThumbBtn.addEventListener("click", () => thumbFileInput.click());
thumbFileInput.addEventListener("change", (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    thumbInput.value = String(reader.result || "");
    updatePreview();
  };
  reader.readAsDataURL(f);
});

previewImage.addEventListener("error", () => {
  previewImage.classList.add("hidden");
  previewEmpty.classList.remove("hidden");
});

[titleInput, subtextInput, platformSelect, socialInput, thumbInput].forEach((el) => {
  el.addEventListener("input", updatePreview);
  el.addEventListener("change", updatePreview);
});

generateBtn.addEventListener("click", () => {
  const target = targetInput.value.trim();
  if (!target) {
    notify("Hãy ném tệp hoặc nhập link đích");
    targetInput.focus();
    return;
  }

  const platform = platformSelect.value;
  const payload = {
    id: makeSlug(10),
    target,
    title: titleInput.value.trim() || "Liên kết đích",
    subtext: subtextInput.value.trim() || "Hoàn tất bước xem để mở link",
    platform,
    social: socialInput.value.trim() || (platform === "youtube" ? "https://youtube.com" : "https://tiktok.com"),
    thumb: thumbInput.value.trim()
  };

  const encoded = encodePayload(payload);
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const distinctUrl = `${baseUrl}?l=${payload.id}&d=${encoded}`;

  outputLinkInput.value = distinctUrl;
  openNewTabLink.href = distinctUrl;
  outputBox.classList.remove("hidden");
  notify("Đã tạo đường link mới riêng biệt");
});

copyBtn.addEventListener("click", async () => {
  if (!outputLinkInput.value) return;
  try {
    await navigator.clipboard.writeText(outputLinkInput.value);
  } catch {
    outputLinkInput.select();
    document.execCommand("copy");
  }
  notify("Đã copy đường link");
});

newOneBtn.addEventListener("click", () => {
  outputBox.classList.add("hidden");
  outputLinkInput.value = "";
  fileInput.value = "";
  fileBadge.classList.add("hidden");
  targetInput.value = "";
  titleInput.value = "";
  subtextInput.value = "";
  thumbInput.value = "";
  updatePreview();
});

function initStandalonePage(data) {
  creatorView.classList.add("hidden");
  standaloneView.classList.remove("hidden");
  backToCreatorLink.href = `${window.location.origin}${window.location.pathname}`;

  const isYT = data.platform === "youtube";
  standalonePlatform.textContent = isYT ? "YOUTUBE" : "TIKTOK";
  standalonePlatform.className = `pill ${isYT ? "youtube" : "tiktok"}`;
  standaloneTitle.textContent = data.title || "Liên kết đích";
  standaloneSubtext.textContent = data.subtext || "";
  document.title = `${data.title || "Mở khóa link"} — Link Studio`;

  if (data.thumb) {
    standaloneImg.src = data.thumb;
    standaloneImg.classList.remove("hidden");
    standaloneNoImg.classList.add("hidden");
  } else {
    standaloneImg.classList.add("hidden");
    standaloneNoImg.classList.remove("hidden");
  }

  taskTitle.textContent = isYT ? "Mở YouTube / Video YouTube" : "Mở TikTok / Video TikTok";
  taskDesc.textContent = `Bấm nút Mở ngay để sang ${isYT ? "YouTube" : "TikTok"}, rồi quay lại trang này.`;
  taskExternalBtn.href = data.social;

  let started = false;
  let timer = null;

  taskExternalBtn.addEventListener("click", () => {
    if (started) return;
    started = true;
    let left = 5;
    statusText.textContent = "Đang đếm ngược mở khóa link đích...";
    countdownText.textContent = `${left}s`;

    timer = setInterval(() => {
      left -= 1;
      if (left > 0) {
        countdownText.textContent = `${left}s`;
      } else {
        clearInterval(timer);
        countdownText.textContent = "SẴN SÀNG";
        countdownText.classList.add("done");
        statusText.textContent = "Đã mở khóa liên kết đích";
        claimTargetBtn.disabled = false;
        claimTargetBtn.textContent = "Mở Link Đích";
      }
    }, 1000);
  });

  claimTargetBtn.addEventListener("click", () => {
    if (claimTargetBtn.disabled) return;
    window.location.href = data.target;
  });
}

window.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const rawData = params.get("d");
  if (rawData) {
    const parsed = decodePayload(rawData);
    if (parsed && parsed.target) {
      initStandalonePage(parsed);
      return;
    }
  }
  updatePreview();
});
