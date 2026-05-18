const MODEL_CONFIG = Object.freeze({
  rootUrl: "models/",
  fileName: "Astronaut_FinnTheFrog.gltf"
});

const ui = {
  animationSelect: null,
  playBtn: null,
  stopBtn: null,
  pauseBtn: null,
  nextBtn: null,
  speedRange: null,
  speedValue: null,
  loopToggle: null,
  statusBox: null
};

const state = {
  engine: null,
  scene: null,
  camera: null,
  animationGroups: [],
  currentIndex: -1,
  isPaused: false,
  modelLoaded: false
};

window.addEventListener("DOMContentLoaded", () => {
  void initializeApp();
});

async function initializeApp() {
  bindUi();
  bindUiEvents();

  const canvas = document.getElementById("renderCanvas");
  state.engine = new BABYLON.Engine(canvas, true);

  try {
    state.scene = createScene(canvas);

    // TODO PAS 3:
    // Crida aqui una funcio asincrona per carregar el model GLTF i
    // registrar les seves animacions.
    // Exemple d'objectiu: await loadModelAndAnimations(state.scene);

    setStatus("Escena base preparada. Consulta el README de la branca d'alumnat.");
  } catch (error) {
    console.error(error);
    setStatus("Error inicialitzant l'escena.");
  }

  state.engine.runRenderLoop(() => {
    if (state.scene) {
      state.scene.render();
    }
  });

  window.addEventListener("resize", () => {
    state.engine.resize();
  });
}

function bindUi() {
  ui.animationSelect = document.getElementById("animationSelect");
  ui.playBtn = document.getElementById("playBtn");
  ui.stopBtn = document.getElementById("stopBtn");
  ui.pauseBtn = document.getElementById("pauseBtn");
  ui.nextBtn = document.getElementById("nextBtn");
  ui.speedRange = document.getElementById("speedRange");
  ui.speedValue = document.getElementById("speedValue");
  ui.loopToggle = document.getElementById("loopToggle");
  ui.statusBox = document.getElementById("statusBox");
}

function bindUiEvents() {
  ui.playBtn.addEventListener("click", () => {
    const index = Number(ui.animationSelect.value);
    playAnimationByIndex(index);
  });

  ui.stopBtn.addEventListener("click", () => {
    const activeGroup = getCurrentGroup();
    if (!activeGroup) {
      setStatus("Cap animacio activa. Implementa el PAS 5.");
      return;
    }

    activeGroup.stop();
    state.isPaused = false;
    setStatus(`Animacio aturada: ${activeGroup.name}`);
  });

  ui.pauseBtn.addEventListener("click", () => {
    const activeGroup = getCurrentGroup();
    if (!activeGroup) {
      setStatus("Cap animacio activa. Implementa el PAS 5.");
      return;
    }

    if (state.isPaused) {
      activeGroup.play(ui.loopToggle.checked);
      state.isPaused = false;
      setStatus(`Animacio continuada: ${activeGroup.name}`);
      return;
    }

    activeGroup.pause();
    state.isPaused = true;
    setStatus(`Animacio pausada: ${activeGroup.name}`);
  });

  ui.nextBtn.addEventListener("click", () => {
    if (state.animationGroups.length === 0) {
      setStatus("No hi ha animacions carregades encara.");
      return;
    }

    const nextIndex = (state.currentIndex + 1) % state.animationGroups.length;
    playAnimationByIndex(nextIndex);
  });

  ui.animationSelect.addEventListener("change", (event) => {
    const index = Number(event.target.value);
    if (!Number.isNaN(index)) {
      playAnimationByIndex(index);
    }
  });

  ui.speedRange.addEventListener("input", () => {
    const speed = Number(ui.speedRange.value);
    ui.speedValue.textContent = `${speed.toFixed(2)}x`;

    const activeGroup = getCurrentGroup();
    if (activeGroup) {
      activeGroup.speedRatio = speed;
    }
  });

  ui.loopToggle.addEventListener("change", () => {
    const activeGroup = getCurrentGroup();
    if (activeGroup) {
      activeGroup.loopAnimation = ui.loopToggle.checked;
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      ui.pauseBtn.click();
    }

    if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      ui.nextBtn.click();
    }
  });
}

function createScene(canvas) {
  const scene = new BABYLON.Scene(state.engine);
  scene.clearColor = new BABYLON.Color4(0.02, 0.04, 0.1, 1);

  state.camera = new BABYLON.ArcRotateCamera(
    "camera",
    Math.PI / 3,
    Math.PI / 3,
    6,
    BABYLON.Vector3.Zero(),
    scene
  );
  state.camera.attachControl(canvas, true);

  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.9;

  // Caixa de referencia: la podeu eliminar quan carregueu el model GLTF.
  const helperBox = BABYLON.MeshBuilder.CreateBox("helperBox", { size: 1 }, scene);
  helperBox.position.y = 0.5;
  const helperMat = new BABYLON.StandardMaterial("helperMat", scene);
  helperMat.diffuseColor = new BABYLON.Color3(0.95, 0.65, 0.15);
  helperBox.material = helperMat;

  scene.registerBeforeRender(() => {
    helperBox.rotation.y += 0.01;
  });

  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 24, height: 24 }, scene);
  const groundMaterial = new BABYLON.StandardMaterial("groundMaterial", scene);
  groundMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.16, 0.27);
  ground.material = groundMaterial;

  return scene;
}

// TODO PAS 3:
// Implementa aquesta funcio per carregar el model GLTF.
// Pista: SceneLoader.ImportMeshAsync("", MODEL_CONFIG.rootUrl, MODEL_CONFIG.fileName, scene)
async function loadModelAndAnimations(scene) {
  setStatus("Implementa loadModelAndAnimations() al PAS 3 del README.");
  return scene;
}

// TODO PAS 4:
// Reomple el <select> amb les animacions carregades.
function registerAnimationGroups(animationGroups) {
  state.animationGroups = animationGroups.slice();
  state.currentIndex = -1;

  ui.animationSelect.innerHTML = "";

  if (state.animationGroups.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No hi ha animacions";
    ui.animationSelect.append(option);
    ui.animationSelect.disabled = true;
    return;
  }

  // TODO: Crear opcions amb el nom de cada AnimationGroup.
  // Quan acabis, deixa el select habilitat i mostra l'estat.
  ui.animationSelect.disabled = true;
  setStatus("Implementa registerAnimationGroups() al PAS 4 del README.");
}

// TODO PAS 5:
// Fer que es pari l'animacio activa i es reprodueixi la seleccionada.
function playAnimationByIndex(index) {
  if (!state.modelLoaded || state.animationGroups.length === 0) {
    setStatus("Encara no hi ha animacions disponibles. Revisa PAS 3, 4 i 5.");
    return;
  }

  const targetGroup = state.animationGroups[index];
  if (!targetGroup) {
    return;
  }

  // TODO:
  // 1) Atura la resta d'animacions.
  // 2) Fes reset() al grup actiu.
  // 3) Configura loopAnimation i speedRatio.
  // 4) play() i actualitza currentIndex / estat.
  setStatus("Implementa playAnimationByIndex() al PAS 5 del README.");
}

function getCurrentGroup() {
  if (state.currentIndex < 0 || state.currentIndex >= state.animationGroups.length) {
    return null;
  }

  return state.animationGroups[state.currentIndex];
}

function setStatus(message) {
  ui.statusBox.textContent = message;
}

// API opcional per proves des de consola.
window.playAnimation = (nameOrIndex, loop = true, speed = 1) => {
  if (typeof nameOrIndex === "number") {
    ui.loopToggle.checked = loop;
    ui.speedRange.value = String(speed);
    ui.speedRange.dispatchEvent(new Event("input"));
    playAnimationByIndex(nameOrIndex);
    return;
  }

  const index = state.animationGroups.findIndex((group) => group.name.toLowerCase() === String(nameOrIndex).toLowerCase());
  if (index >= 0) {
    ui.loopToggle.checked = loop;
    ui.speedRange.value = String(speed);
    ui.speedRange.dispatchEvent(new Event("input"));
    playAnimationByIndex(index);
  }
};
