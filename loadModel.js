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
  isPaused: false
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
    state.scene = await createScene(canvas);
    setStatus("Escena preparada.");
  } catch (error) {
    console.error(error);
    setStatus("Error carregant l'escena. Revisa la consola.");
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
      return;
    }

    activeGroup.stop();
    state.isPaused = false;
    setStatus(`Animacio aturada: ${activeGroup.name}`);
  });

  ui.pauseBtn.addEventListener("click", () => {
    const activeGroup = getCurrentGroup();
    if (!activeGroup) {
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
      return;
    }

    const nextIndex = (state.currentIndex + 1) % state.animationGroups.length;
    playAnimationByIndex(nextIndex);
  });

  ui.animationSelect.addEventListener("change", (event) => {
    const index = Number(event.target.value);
    playAnimationByIndex(index);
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

async function createScene(canvas) {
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
  state.camera.wheelDeltaPercentage = 0.01;
  state.camera.lowerRadiusLimit = 1;
  state.camera.upperRadiusLimit = 40;

  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.9;

  const key = new BABYLON.DirectionalLight("key", new BABYLON.Vector3(-1, -2, -1), scene);
  key.position = new BABYLON.Vector3(10, 12, 8);
  key.intensity = 0.55;

  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 24, height: 24 }, scene);
  const groundMaterial = new BABYLON.StandardMaterial("groundMaterial", scene);
  groundMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.16, 0.27);
  groundMaterial.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);
  ground.material = groundMaterial;
  ground.position.y = -0.01;

  const envTex = BABYLON.CubeTexture.CreateFromPrefilteredData(
    "https://assets.babylonjs.com/environments/environmentSpecular.env",
    scene
  );
  scene.environmentTexture = envTex;
  scene.environmentIntensity = 0.8;

  scene.animationPropertiesOverride = new BABYLON.AnimationPropertiesOverride();
  scene.animationPropertiesOverride.enableBlending = true;
  scene.animationPropertiesOverride.blendingSpeed = 0.08;
  scene.animationPropertiesOverride.loopMode = BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE;

  await loadMainModel(scene);
  return scene;
}

async function loadMainModel(scene) {
  setStatus("Carregant model 3D...");

  const result = await BABYLON.SceneLoader.ImportMeshAsync(
    "",
    MODEL_CONFIG.rootUrl,
    MODEL_CONFIG.fileName,
    scene
  );

  const meshesWithGeometry = result.meshes.filter((mesh) => mesh.getTotalVertices && mesh.getTotalVertices() > 0);
  focusCameraOnMeshes(meshesWithGeometry);

  registerAnimationGroups(result.animationGroups);

  if (state.animationGroups.length > 0) {
    playAnimationByIndex(0);
  } else {
    setStatus("Model carregat, pero no te animacions.");
  }
}

function focusCameraOnMeshes(meshes) {
  if (!meshes || meshes.length === 0) {
    state.camera.setTarget(BABYLON.Vector3.Zero());
    state.camera.radius = 6;
    return;
  }

  let min = new BABYLON.Vector3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
  let max = new BABYLON.Vector3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);

  for (const mesh of meshes) {
    const bounds = mesh.getBoundingInfo().boundingBox;
    min = BABYLON.Vector3.Minimize(min, bounds.minimumWorld);
    max = BABYLON.Vector3.Maximize(max, bounds.maximumWorld);
  }

  const center = min.add(max).scale(0.5);
  const size = max.subtract(min);
  const radius = Math.max(size.length() * 0.5, 1);

  state.camera.setTarget(center);
  state.camera.radius = radius * 2.4;
  state.camera.lowerRadiusLimit = radius * 0.6;
  state.camera.upperRadiusLimit = radius * 6;
}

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

  ui.animationSelect.disabled = false;

  state.animationGroups.forEach((group, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = group.name || `Animacio ${index + 1}`;
    ui.animationSelect.append(option);
  });

  setStatus(`${state.animationGroups.length} animacions detectades.`);
}

function playAnimationByIndex(index) {
  const targetGroup = state.animationGroups[index];
  if (!targetGroup) {
    return;
  }

  state.animationGroups.forEach((group, currentIndex) => {
    if (currentIndex !== index) {
      group.stop();
    }
  });

  targetGroup.reset();
  targetGroup.loopAnimation = ui.loopToggle.checked;
  targetGroup.speedRatio = Number(ui.speedRange.value);
  targetGroup.play(ui.loopToggle.checked);

  state.currentIndex = index;
  state.isPaused = false;
  ui.animationSelect.value = String(index);
  setStatus(`Animacio activa: ${targetGroup.name}`);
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
