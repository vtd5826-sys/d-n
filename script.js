const STORAGE_KEY = "tdz_isolated_links_v1";

const creatorPage = document.getElementById("creatorPage");
const openPage = document.getElementById("openPage");

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const fileTag = document.getElementById("fileTag");

const targetLink = document.getElementById("targetLink");
const mainText = document.getElementById("mainText");
const smallText = document.getElementById("smallText");
const platform = document.getElementById("platform");
const socialLink = document.getElementById("socialLink");
const thumbUrl = document.getElementById("thumbUrl");
const pickThumb = document.getElementById("pickThumb");
const thumbFile = document.getElementById("thumbFile");
const createBtn = document.getElementById("createBtn");

const prevImg = document.getElementById("prevImg");
const prevEmpty = document.getElementById("prevEmpty");
const prevBadge = document.getElementById("prevBadge");
const prevPlatform = document.getElementById("prevPlatform");
const prevHost = document.getElementById("prevHost");
const prevTitle = document.getElementById("prevTitle");
const prevSub = document.getElementById("prevSub");

const createdBox = document.getElementById("createdBox");
const newLinkField = document.getElementById("newLinkField");
const copyBtn = document.getElementById("copyBtn");
const openLinkBtn = document.getElementById("openLinkBtn");
const resetBtn = document.getElementById("resetBtn");

const openBadge = document.getElementById("openBadge");
const homeLink = document.getElementById("homeLink");
const openImg = document.getElementById("openImg");
const openEmpty = document.getElementById("openEmpty");
const openTitle = document.getElementById("openTitle");
const openSub = document.getElementById("openSub");
const stepLabel = document.getElementById("stepLabel");
const socialGoBtn = document.getElementById("socialGoBtn");
const stepState = document.getElementById("stepState");
const countNum = document.getElementById("countNum");
const finalGoBtn = document.getElementById("finalGoBtn");

const msg = document.getElementById("msg");

function toast(text) {
  msg.textContent = text;
  msg.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => msg.classList.add("hidden"), 2000);
}

function readDb() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function newId(len = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}

function hostOf(raw) {
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return platform.value === "youtube" ? "youtube.com" : "tiktok.com";
  }
}

function basePath() {
  return `${window.location.origin}${window.location.pathname}`;
}

function renderPreview() {
  const isYT = platform.value === "youtube";
  prevBadge.textContent = isYT ? "YOUTUBE" : "TIKTOK";
  prevBadge.className = `badge ${isYT ? "yt" : "tt"}`;
  prevPlatform.textContent = isYT ? "YouTube / Video YouTube" : "TikTok / Video TikTok";
  prevHost.textContent = hostOf(socialLink.value.trim());
  prevTitle.textContent = mainText.value.trim() || "Text chính";
  prevSub.textContent = smallText.value.trim() || "Text nhỏ";

  const src = thumbUrl.value.trim();
  if (src) {
    prevImg.src = src;
    prevImg.classList.remove("hidden");
    prevEmpty.classList.add("hidden");
  } else {
    prevImg.src = "";
    prevImg.classList.add("hidden");
    prevEmpty.classList.remove("hidden");
  }
}

function acceptFile(file) {
  if (!file) return;
  targetLink.value = URL.createObjectURL(file);
  if (!mainText.value.trim()) mainText.value = file.name;
  if (!smallText.value.trim()) smallText.value = `Tệp: ${file.name}`;
  fileTag.textContent = file.name;
  fileTag.classList.remove("hidden");
  renderPreview();
  toast("Đã nhận tệp");
}

["dragenter", "dragover"].forEach((e) => {
  dropZone.addEventListener(e, (ev) => {
    ev.preventDefault();
    dropZone.classList.add("over");
  });
});

["dragleave", "drop"].forEach((e) => {
  dropZone.addEventListener(e, (ev) => {
    ev.preventDefault();
    dropZone.classList.remove("over");
  });
});

dropZone.addEventListener("drop", (ev) => {
  const f = ev.dataTransfer?.files?.[0];
  if (f) return acceptFile(f);
  const u = ev.dataTransfer?.getData("text/uri-list") || ev.dataTransfer?.getData("text/plain");
  if (u) {
    targetLink.value = u.trim();
    renderPreview();
    toast("Đã nhận link");
  }
});

dropZone.addEventListener("click", () => fileInput.click());
dropZone.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    fileInput.click();
  }
});
fileInput.addEventListener("change", (ev) => {
  if (ev.target.files?.[0]) acceptFile(ev.target.files[0]);
});

pickThumb.addEventListener("click", () => thumbFile.click());
thumbFile.addEventListener("change", (ev) => {
  const f = ev.target.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    thumbUrl.value = String(reader.result || "");
    renderPreview();
  };
  reader.readAsDataURL(f);
});

prevImg.addEventListener("error", () => {
  prevImg.classList.add("hidden");
  prevEmpty.classList.remove("hidden");
});

[mainText, smallText, platform, socialLink, thumbUrl].forEach((el) => {
  el.addEventListener("input", renderPreview);
  el.addEventListener("change", renderPreview);
});

createBtn.addEventListener("click", () => {
  const target = targetLink.value.trim();
  if (!target) {
    toast("Hãy ném tệp hoặc nhập link đích");
    targetLink.focus();
    return;
  }

  const id = newId(8);
  const db = readDb();
  db[id] = {
    target,
    title: mainText.value.trim() || "Liên kết đích",
    sub: smallText.value.trim() || "",
    platform: platform.value,
    social: socialLink.value.trim() || (platform.value === "youtube" ? "https://youtube.com" : "https://tiktok.com"),
    thumb: thumbUrl.value.trim()
  };
  writeDb(db);

  const link = `${basePath()}?go=${id}`;
  newLinkField.value = link;
  openLinkBtn.href = link;
  createdBox.classList.remove("hidden");
  toast("Đã tạo link mới");
});

copyBtn.addEventListener("click", async () => {
  if (!newLinkField.value) return;
  try {
    await navigator.clipboard.writeText(newLinkField.value);
  } catch {
    newLinkField.select();
    document.execCommand("copy");
  }
  toast("Đã copy link");
});

resetBtn.addEventListener("click", () => {
  createdBox.classList.add("hidden");
  newLinkField.value = "";
  fileInput.value = "";
  fileTag.classList.add("hidden");
  targetLink.value = "";
  mainText.value = "";
  smallText.value = "";
  thumbUrl.value = "";
  renderPreview();
});

function mountOpenPage(item) {
  creatorPage.classList.add("hidden");
  openPage.classList.remove("hidden");
  homeLink.href = basePath();

  const isYT = item.platform === "youtube";
  openBadge.textContent = isYT ? "YOUTUBE" : "TIKTOK";
  openBadge.className = `badge ${isYT ? "yt" : "tt"}`;
  openTitle.textContent = item.title;
  openSub.textContent = item.sub;

  if (item.thumb) {
    openImg.src = item.thumb;
    openImg.classList.remove("hidden");
    openEmpty.classList.add("hidden");
  } else {
    openImg.classList.add("hidden");
    openEmpty.classList.remove("hidden");
  }

  stepLabel.textContent = isYT ? "Mở YouTube / Video YouTube" : "Mở TikTok / Video TikTok";
  socialGoBtn.href = item.social;

  let started = false;
  socialGoBtn.addEventListener("click", () => {
    if (started) return;
    started = true;
    let sec = 5;
    stepState.textContent = "Đang đếm ngược...";
    countNum.textContent = `${sec}s`;

    const iv = setInterval(() => {
      sec -= 1;
      if (sec > 0) {
        countNum.textContent = `${sec}s`;
      } else {
        clearInterval(iv);
        countNum.textContent = "XONG";
        stepState.textContent = "Đã mở khóa";
        finalGoBtn.disabled = false;
      }
    }, 1000);
  });

  finalGoBtn.addEventListener("click", () => {
    if (!finalGoBtn.disabled) {
      window.location.href = item.target;
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  const goId = new URLSearchParams(window.location.search).get("go");
  if (goId) {
    const db = readDb();
    if (db[goId]) {
      mountOpenPage(db[goId]);
      return;
    }
  }
  renderPreview();
});
