let engine, scene;
let loaded = false;
const animByName = new Map(); // nombre(minusculas) -> AnimationGroup

(function init() {
  const canvas = document.getElementById("renderCanvas");
  engine = new BABYLON.Engine(canvas, true);

  scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.05, 0.06, 0.08, 1);

  // Cámara orbital
  const camera = new BABYLON.ArcRotateCamera("cam",
    Math.PI / 4, Math.PI / 3, 5, BABYLON.Vector3.Zero(), scene);
  camera.attachControl(canvas, true);

  // Luces
  new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);

  // Entorno bonito (opcional)
  const envTex = BABYLON.CubeTexture.CreateFromPrefilteredData(
    "https://assets.babylonjs.com/environments/environmentSpecular.env",
    scene
  );
  scene.environmentTexture = envTex;
  scene.createDefaultSkybox(envTex, true, 1000, 0.5);
  scene.environmentIntensity = 1.0;
  scene.imageProcessingConfiguration.exposure = 1.2;
  scene.imageProcessingConfiguration.contrast = 1.05;

  // Suavizar cross-fade entre animaciones
  scene.animationPropertiesOverride = new BABYLON.AnimationPropertiesOverride();
  scene.animationPropertiesOverride.enableBlending = true;
  scene.animationPropertiesOverride.blendingSpeed = 0.08;

  //  Cargar tu modelo con animaciones
  // Necesita tener incluidos en el HTML:
  // <script src="https://cdn.babylonjs.com/babylon.js" defer></script>
  // <script src="https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js" defer></script>
  BABYLON.SceneLoader.Append("models/", "Astronaut_FinnTheFrog.gltf", scene, () => {
    console.log("✅ Modelo cargado");

    // Indexar AnimationGroups por nombre (insensible a mayúsculas)
    animByName.clear();
    scene.animationGroups.forEach(g => {
      animByName.set(g.name.toLowerCase(), g);
    });

    // Log para que veas los nombres
    console.log("Animaciones disponibles:", scene.animationGroups.map(g => g.name));

    // Encadrar y listo
    scene.createDefaultCameraOrLight(true, true, true);

    // Marca como cargado y reproduce algo por defecto si existe
    loaded = true;
    if (scene.animationGroups.length > 0) {
      playAnimation(scene.animationGroups[0].name); // primera animación
    }
  });

  engine.runRenderLoop(() => scene.render());
  window.addEventListener("resize", () => engine.resize());
})();

// Función para reproducir por nombre o índice
// name: string | number, loop=true, speed=1.0
function playAnimation(name, loop = true, speed = 1.0) {
  if (!loaded) {
    console.warn("Modelo aún no cargado");
    return;
  }

  // Parar todo
  scene.animationGroups.forEach(g => g.stop());

  // Buscar grupo por nombre o índice
  let group = null;
  if (typeof name === "number") {
    group = scene.animationGroups[name] ?? null;
  } else {
    group = animByName.get(String(name).toLowerCase()) ?? null;
  }

  if (!group) {
    console.warn("Animación no encontrada:", name, "Disponibles:", scene.animationGroups.map(g => g.name));
    return;
  }

  group.reset();
  group.loopAnimation = loop;
  group.speedRatio = speed;
  group.play(loop);
}

// Exponerla para los botones del HTML (<button onclick="playAnimation('Idle')">)
window.playAnimation = playAnimation;
