const startScreen = document.querySelector("#startScreen");
const experience = document.querySelector("#experience");
const startButton = document.querySelector("#startButton");
const statusLabel = document.querySelector("#statusLabel");
const cameraStateText = document.querySelector("#cameraStateText");
const educationMessage = document.querySelector("#educationMessage");
const messageIcon = document.querySelector("#messageIcon");
const scoreValue = document.querySelector("#scoreValue");
const correctValue = document.querySelector("#correctValue");
const decisionValue = document.querySelector("#decisionValue");
const lightBadge = document.querySelector("#lightBadge");
const activityPrompt = document.querySelector("#activityPrompt");
const photoState = document.querySelector("#photoState");
const photoPreview = document.querySelector("#photoPreview");
const photoButton = document.querySelector("#photoButton");
const shareButton = document.querySelector("#shareButton");
const cameraPanel = document.querySelector(".camera-panel");
const toolButtons = document.querySelectorAll("[data-accessory]");

const accessories = {
  helmet: {
    id: "helmetAccessory",
    icon: "H",
    points: 10,
    message: "Usar casco reduce lesiones en la cabeza."
  },
  glasses: {
    id: "glassesAccessory",
    icon: "G",
    points: 8,
    message: "Usar gafas protege tus ojos del sol y polvo."
  },
  stopSign: {
    id: "stopSignAccessory",
    icon: "P",
    points: 12,
    message: "Respeta la senal de PARE."
  },
  trafficLight: {
    ids: ["trafficLightRedAccessory", "trafficLightYellowAccessory", "trafficLightGreenAccessory"],
    icon: "S",
    points: 10,
    message: "Respeta el semaforo."
  },
  phoneAlert: {
    id: "phoneAlertAccessory",
    icon: "!",
    points: 9,
    message: "No uses el celular al cruzar."
  },
  demo: {
    id: "demoAccessory",
    icon: "AR",
    points: 4,
    message: "Filtro vial activo."
  }
};

let score = 0;
let correctDecisions = 0;
let totalDecisions = 0;
let currentLight = "red";
let activeAccessory = "helmet";
let lastPhotoFile = null;
let lastPreviewUrl = null;

function setMessage(symbol, text) {
  messageIcon.textContent = symbol;
  educationMessage.textContent = text;
}

function setStatus(text) {
  statusLabel.textContent = text;
  cameraStateText.textContent = text;
}

function updateScore(points) {
  score = Math.max(0, score + points);
  scoreValue.textContent = score;
}

function updateDecisionCounters() {
  correctValue.textContent = correctDecisions;
  decisionValue.textContent = totalDecisions;
}

function setAccessoryVisibility(name) {
  Object.entries(accessories).forEach(([key, accessory]) => {
    const ids = accessory.ids || [accessory.id];
    ids.forEach((id) => {
      const element = document.querySelector(`#${id}`);
      if (element) element.setAttribute("visible", key === name ? "true" : "false");
    });
  });

  if (name === "trafficLight") updateTrafficLightFilter();

  toolButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.accessory === name);
  });
}

function selectAccessory(name) {
  const next = accessories[name] ? name : "helmet";
  const accessory = accessories[next];
  activeAccessory = next;
  setAccessoryVisibility(next);
  updateScore(accessory.points);
  setMessage(accessory.icon, accessory.message);
}

function bindFaceDetectionStatus() {
  document.querySelectorAll("[mindar-face-target]").forEach((target) => {
    target.addEventListener("targetFound", () => setStatus("Seguridad Vial Bogota"));
    target.addEventListener("targetLost", () => setStatus("FaceAR"));
  });
}

function findCameraVideo() {
  const videos = [...document.querySelectorAll("video")];
  return videos.find((video) => video.readyState >= 2 && video.videoWidth > 0) || videos[0] || null;
}

function findArCanvas() {
  const canvases = [...document.querySelectorAll("canvas")];
  return canvases.find((canvas) => canvas.width > 0 && canvas.height > 0) || null;
}

function placeCameraVideo() {
  const video = findCameraVideo();
  if (!video) return null;

  video.classList.add("mindar-camera-video");
  video.setAttribute("playsinline", "");
  video.muted = true;

  if (cameraPanel && !cameraPanel.contains(video)) {
    cameraPanel.insertBefore(video, cameraPanel.firstChild);
  }

  return video;
}

function stabilizeCameraVideo() {
  let attempts = 0;
  const timer = window.setInterval(() => {
    const video = placeCameraVideo();
    attempts += 1;

    if (video && video.readyState >= 2 && video.videoWidth > 0) {
      window.clearInterval(timer);
      setStatus("FaceAR");
    }

    if (attempts > 30) {
      window.clearInterval(timer);
      if (!video) setMessage("!", "Activa permisos de camara.");
    }
  }, 250);
}

function drawCover(ctx, source, width, height, sourceWidth, sourceHeight) {
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;
  const dx = (width - drawWidth) / 2;
  const dy = (height - drawHeight) / 2;
  ctx.drawImage(source, dx, dy, drawWidth, drawHeight);
}

async function canvasToBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.95));
}

async function takePhoto() {
  const video = findCameraVideo();
  const arCanvas = findArCanvas();

  if (!video || !video.videoWidth || !video.videoHeight) {
    setMessage("!", "No se pudo tomar la foto.");
    return;
  }

  if (!arCanvas) {
    setMessage("!", "Espera un momento e intenta de nuevo.");
    return;
  }

  const width = arCanvas.width || video.videoWidth;
  const height = arCanvas.height || video.videoHeight;
  const output = document.createElement("canvas");
  output.width = width;
  output.height = height;
  const ctx = output.getContext("2d", { alpha: false });

  try {
    ctx.fillStyle = "#050914";
    ctx.fillRect(0, 0, width, height);
    drawCover(ctx, video, width, height, video.videoWidth, video.videoHeight);
    ctx.drawImage(arCanvas, 0, 0, width, height);
  } catch (error) {
    console.error("Error componiendo captura:", error);
    setMessage("!", "El navegador bloqueo la captura.");
    return;
  }

  const blob = await canvasToBlob(output);
  if (!blob) {
    setMessage("!", "No se pudo generar la foto.");
    return;
  }

  lastPhotoFile = new File([blob], "facear-seguridad-vial-bogota.png", { type: "image/png" });

  if (lastPreviewUrl) URL.revokeObjectURL(lastPreviewUrl);
  lastPreviewUrl = URL.createObjectURL(blob);
  photoPreview.src = lastPreviewUrl;
  photoPreview.classList.remove("is-hidden");
  photoState.textContent = "Lista";
  shareButton.disabled = false;
  setMessage("IMG", "Foto lista para compartir.");
}

function downloadPhoto(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function sharePhoto() {
  if (!lastPhotoFile) {
    setMessage("IMG", "Primero toma una foto.");
    return;
  }

  try {
    if (navigator.canShare && navigator.canShare({ files: [lastPhotoFile] })) {
      await navigator.share({
        title: "FaceAR Seguridad Vial Bogota",
        text: "Experiencia AR de seguridad vial.",
        files: [lastPhotoFile]
      });
      setMessage("OK", "Foto compartida.");
      return;
    }
  } catch (error) {
    console.warn("No se pudo compartir, se descargara la foto:", error);
  }

  downloadPhoto(lastPhotoFile);
  setMessage("DL", "Foto descargada.");
}

function setTrafficLight(light) {
  currentLight = light;
  const isRed = light === "red";
  const isYellow = light === "yellow";
  lightBadge.textContent = isRed ? "Rojo" : isYellow ? "Amarillo" : "Verde";
  lightBadge.classList.toggle("red", isRed);
  lightBadge.classList.toggle("yellow", isYellow);
  lightBadge.classList.toggle("green", !isRed && !isYellow);
  activityPrompt.textContent = isRed ? "Espera antes de cruzar." : isYellow ? "Preparate, no cruces todavia." : "Cruza con atencion.";

  updateTrafficLightFilter();
}

function updateTrafficLightFilter() {
  const isTrafficActive = activeAccessory === "trafficLight";
  const map = {
    red: "trafficLightRedAccessory",
    yellow: "trafficLightYellowAccessory",
    green: "trafficLightGreenAccessory"
  };

  Object.values(map).forEach((id) => {
    document.querySelector(`#${id}`)?.setAttribute("visible", "false");
  });

  if (isTrafficActive) {
    document.querySelector(`#${map[currentLight]}`)?.setAttribute("visible", "true");
  }
}

function toggleTrafficLight() {
  const next = currentLight === "red" ? "yellow" : currentLight === "yellow" ? "green" : "red";
  setTrafficLight(next);
  selectAccessory("trafficLight");
}

function makeDecision(action) {
  const correct = ((currentLight === "red" || currentLight === "yellow") && action === "wait") || (currentLight === "green" && action === "cross");
  totalDecisions += 1;

  if (correct) {
    correctDecisions += 1;
    updateScore(20);
    setMessage("OK", action === "wait" ? "Correcto. Esperar evita riesgos." : "Correcto. Verde permite cruzar con atencion.");
  } else {
    updateScore(-5);
    setMessage("!", "Incorrecto. Cruzar en rojo aumenta el riesgo.");
  }

  updateDecisionCounters();
}

function startExperience() {
  startScreen.classList.add("is-hidden");
  experience.classList.remove("is-hidden");
  setStatus("FaceAR");
  selectAccessory(activeAccessory);
  stabilizeCameraVideo();
}

startButton.addEventListener("click", startExperience);
photoButton.addEventListener("click", takePhoto);
shareButton.addEventListener("click", sharePhoto);
document.querySelector("#changeLightButton").addEventListener("click", toggleTrafficLight);
document.querySelector("#crossButton").addEventListener("click", () => makeDecision("cross"));
document.querySelector("#waitButton").addEventListener("click", () => makeDecision("wait"));

toolButtons.forEach((button) => {
  button.addEventListener("click", () => selectAccessory(button.dataset.accessory));
});

document.querySelector("#bigArButton")?.addEventListener("click", () => selectAccessory("demo"));

document.querySelector("#clearButton").addEventListener("click", () => {
  Object.values(accessories).forEach((accessory) => {
    const ids = accessory.ids || [accessory.id];
    ids.forEach((id) => document.querySelector(`#${id}`)?.setAttribute("visible", "false"));
  });
  toolButtons.forEach((button) => button.classList.remove("is-active"));
  setMessage("AR", "Accesorios ocultos.");
});

window.addEventListener("beforeunload", () => {
  if (lastPreviewUrl) URL.revokeObjectURL(lastPreviewUrl);
});

setTrafficLight("red");
updateDecisionCounters();
setAccessoryVisibility("helmet");
bindFaceDetectionStatus();
