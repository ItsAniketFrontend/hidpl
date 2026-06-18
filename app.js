import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* =========================================================
   MODEL CATALOG
   ---------------------------------------------------------
   Swap these for HIDPL's real models later.
   Just drop .glb files into a /models folder and point
   `url` at them, e.g.  url: "models/your-model.glb"
   ========================================================= */
const MODELS = [
  {
    title: "Damaged Helmet",
    meta: "PBR · 1 mesh",
    url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb",
  },
  {
    title: "Flight Helmet",
    meta: "PBR · multi-part",
    url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/FlightHelmet/glTF/FlightHelmet.gltf",
  },
  {
    title: "Avocado",
    meta: "PBR · scan",
    url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb",
  },
  {
    title: "Boom Box",
    meta: "PBR · product",
    url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BoomBox/glTF-Binary/BoomBox.glb",
  },
  {
    title: "Water Bottle",
    meta: "PBR · product",
    url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/WaterBottle/glTF-Binary/WaterBottle.glb",
  },
  {
    title: "Lantern",
    meta: "PBR · prop",
    url: "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Lantern/glTF-Binary/Lantern.glb",
  },
];

/* =========================================================
   BUILD GALLERY GRID
   ========================================================= */
const grid = document.getElementById("grid");
document.getElementById("year").textContent = "2026";

MODELS.forEach((m, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <div class="card__thumb">
      <span class="card__badge">3D</span>
      <div class="card__play"><span>▶</span></div>
    </div>
    <div class="card__body">
      <div class="card__title">${m.title}</div>
      <div class="card__meta">${m.meta}</div>
    </div>`;
  card.addEventListener("click", () => openViewer(i));
  grid.appendChild(card);
});

/* =========================================================
   THREE.JS VIEWER
   ========================================================= */
const viewerEl = document.getElementById("viewer");
const stage = document.getElementById("stage");
const loader = document.getElementById("loader");
const loaderText = document.getElementById("loader-text");

let renderer, scene, camera, controls, currentModel, raf;
let envMap;

function initThree() {
  if (renderer) return;

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  stage.appendChild(renderer.domElement);

  scene = new THREE.Scene();

  // Image-based lighting for nice PBR look (Sketchfab-style)
  const pmrem = new THREE.PMREMGenerator(renderer);
  envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envMap;

  camera = new THREE.PerspectiveCamera(45, 1, 0.01, 1000);
  camera.position.set(0, 0, 3);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotateSpeed = 1.6;

  // Fill lights
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aaff, 0.7);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  window.addEventListener("resize", resize);
}

function resize() {
  if (!renderer) return;
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function frameObject(obj) {
  // Center + scale the model so it always fits the view
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());

  obj.position.sub(center); // center at origin

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const fov = camera.fov * (Math.PI / 180);
  let dist = (maxDim / 2) / Math.tan(fov / 2);
  dist *= 1.6; // padding

  camera.position.set(0, maxDim * 0.15, dist);
  camera.near = dist / 100;
  camera.far = dist * 100;
  camera.updateProjectionMatrix();

  controls.target.set(0, 0, 0);
  controls.minDistance = dist * 0.4;
  controls.maxDistance = dist * 4;
  controls.update();
}

const gltfLoader = new GLTFLoader();

function loadModel(model) {
  loader.style.display = "flex";
  loaderText.textContent = "Loading 3D model…";

  if (currentModel) {
    scene.remove(currentModel);
    currentModel.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((mt) => mt.dispose());
      }
    });
    currentModel = null;
  }

  gltfLoader.load(
    model.url,
    (gltf) => {
      currentModel = gltf.scene;
      scene.add(currentModel);
      resize();
      frameObject(currentModel);
      loader.style.display = "none";
    },
    (xhr) => {
      if (xhr.total) {
        const pct = Math.round((xhr.loaded / xhr.total) * 100);
        loaderText.textContent = `Loading… ${pct}%`;
      }
    },
    (err) => {
      console.error(err);
      loaderText.textContent = "Could not load this model.";
    }
  );
}

function animate() {
  raf = requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

/* =========================================================
   OPEN / CLOSE
   ========================================================= */
function openViewer(index) {
  const model = MODELS[index];
  initThree();

  document.getElementById("viewer-title").textContent = model.title;
  viewerEl.classList.add("open");
  viewerEl.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  resize();
  loadModel(model);
  if (!raf) animate();
}

function closeViewer() {
  viewerEl.classList.remove("open");
  viewerEl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  controls && (controls.autoRotate = false);
  document.getElementById("btn-autorotate").classList.remove("active");
  cancelAnimationFrame(raf);
  raf = null;
}

/* =========================================================
   CONTROLS UI
   ========================================================= */
document.getElementById("btn-close").addEventListener("click", closeViewer);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && viewerEl.classList.contains("open")) closeViewer();
});

document.getElementById("btn-autorotate").addEventListener("click", (e) => {
  controls.autoRotate = !controls.autoRotate;
  e.currentTarget.classList.toggle("active", controls.autoRotate);
});

document.getElementById("btn-reset").addEventListener("click", () => {
  if (currentModel) frameObject(currentModel);
});

document.getElementById("btn-fullscreen").addEventListener("click", () => {
  if (!document.fullscreenElement) viewerEl.requestFullscreen?.();
  else document.exitFullscreen?.();
});
