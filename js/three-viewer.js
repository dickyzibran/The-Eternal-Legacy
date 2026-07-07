import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

class ModelViewer {
constructor(container) {
    this.container = container;
    this.modelPath = container.dataset.model;
    this.cameraZ = parseFloat(container.dataset.cameraZ) || 4;
    this.cameraY = parseFloat(container.dataset.cameraY) || 0.5;
    this.rotateSpeed = parseFloat(container.dataset.rotateSpeed) || 2;
    this.modelScale = parseFloat(container.dataset.modelScale) || 0;
    this.enableZoom = container.dataset.zoom !== 'false';

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.model = null;
    this.mixer = null;
    this.clock = new THREE.Clock();
    this.animationId = null;
    this.isVisible = false;
    this.isLoaded = false;
    this.isDisposed = false;

    this._init();
    this._setupObserver();
  }
_init() {
    const width = this.container.clientWidth || 300;
    const height = this.container.clientHeight || 300;

    const isBallonDor = this.modelPath && this.modelPath.toLowerCase().includes('ballon_dor');
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(0, this.cameraY, this.cameraZ);
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = isBallonDor ? 2.8 : 1.8;
    this.container.appendChild(this.renderer.domElement);
    const ambient = new THREE.AmbientLight(0xffffff, isBallonDor ? 1.5 : 0.6);
    this.scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, isBallonDor ? 2.8 : 1.2);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = false;
    this.scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xD4AF37, isBallonDor ? 1.5 : 0.4);
    fillLight.position.set(-4, 3, -2);
    this.scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, isBallonDor ? 2.0 : 0.6);
    rimLight.position.set(0, 2, -6);
    this.scene.add(rimLight);
    const bottomLight = new THREE.PointLight(0xD4AF37, isBallonDor ? 1.2 : 0.3, 10);
    bottomLight.position.set(0, -2, 0);
    this.scene.add(bottomLight);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = this.rotateSpeed;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 10;
    this.controls.minPolarAngle = Math.PI * 0.2;
    this.controls.maxPolarAngle = Math.PI * 0.75;
    this._resizeHandler = () => this._onResize();
    window.addEventListener('resize', this._resizeHandler);
  }
_loadModel() {
    if (this.isLoaded || this.isDisposed) return;
    this.isLoaded = true;

    const loader = new GLTFLoader();
    const isBallonDor = this.modelPath && this.modelPath.toLowerCase().includes('ballon_dor');

    loader.load(
      this.modelPath,
      (gltf) => {
        if (this.isDisposed) return;

        this.model = gltf.scene;
        const box = new THREE.Box3().setFromObject(this.model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetSize = this.modelScale || (isBallonDor ? 2.5 : 2.2);
        const scale = targetSize / maxDim;
        this.model.scale.setScalar(scale);
        this.model.position.x = -center.x * scale;
        this.model.position.y = -center.y * scale;
        this.model.position.z = -center.z * scale;
        this.model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.envMapIntensity = isBallonDor ? 4.0 : 1.0;
              if (isBallonDor) {
                if (child.material.color) {
                  child.material.color.setHex(0xffca36);
                  child.material.emissive = new THREE.Color(0x473703);
                  child.material.emissiveIntensity = 0.75;
                }
                child.material.roughness = 0.08;
                child.material.metalness = 0.95;
                if ('clearcoat' in child.material) {
                  child.material.clearcoat = 1.0;
                  child.material.clearcoatRoughness = 0.03;
                }
              } else if (child.material.metalness !== undefined && child.material.metalness > 0.5) {
                child.material.roughness = Math.max(0.1, child.material.roughness * 0.8);
              }
            }
          }
        });

        this.scene.add(this.model);
        if (gltf.animations && gltf.animations.length > 0) {
          this.mixer = new THREE.AnimationMixer(this.model);
          gltf.animations.forEach((clip) => {
            this.mixer.clipAction(clip).play();
          });
        }
        this._addEnvironment();
        this.container.classList.add('model-loaded');
        this.renderer.render(this.scene, this.camera);
      },
      (progress) => {
        if (progress.total > 0) {
          const percent = Math.round((progress.loaded / progress.total) * 100);
          const loadingText = this.container.querySelector('.model-viewer__loading-text');
          if (loadingText) loadingText.textContent = `Loading ${percent}%`;
        }
      },
      (error) => {
        console.error(`[ModelViewer] Error loading ${this.modelPath}:`, error);
        const loadingText = this.container.querySelector('.model-viewer__loading-text');
        if (loadingText) loadingText.textContent = 'Failed to load';
      }
    );
  }
_addEnvironment() {
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const envScene = new THREE.Scene();

    const isBallonDor = this.modelPath && this.modelPath.toLowerCase().includes('ballon_dor');
    const envColor1 = new THREE.Color(isBallonDor ? 0xffeb80 : 0x111111);
    const envColor2 = new THREE.Color(isBallonDor ? 0xb8960c : 0x332200);

    const envGeometry = new THREE.SphereGeometry(20, 32, 32);
    const envMaterial = new THREE.MeshBasicMaterial({
      color: envColor2,
      side: THREE.BackSide,
    });
    const envMesh = new THREE.Mesh(envGeometry, envMaterial);
    envScene.add(envMesh);
    const envLight1 = new THREE.PointLight(0xffffff, isBallonDor ? 15 : 5, 30);
    envLight1.position.set(5, 5, 5);
    envScene.add(envLight1);

    const envLight2 = new THREE.PointLight(0xfff5cc, isBallonDor ? 10 : 2, 30);
    envLight2.position.set(-5, 3, -5);
    envScene.add(envLight2);

    const envMap = pmremGenerator.fromScene(envScene).texture;
    this.scene.environment = envMap;
    pmremGenerator.dispose();
  }
_setupObserver() {
    this._observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible) {
            this._loadModel();
            this._startRenderLoop();
          } else {
            this._stopRenderLoop();
          }
        });
      },
      { rootMargin: '200px 0px' }
    );
    this._observer.observe(this.container);
  }
_startRenderLoop() {
    if (this.animationId || this.isDisposed) return;

    const animate = () => {
      this.animationId = requestAnimationFrame(animate);
      if (this.mixer) {
        const delta = this.clock.getDelta();
        this.mixer.update(delta);
      }
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  _stopRenderLoop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
_onResize() {
    if (this.isDisposed) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
dispose() {
    this.isDisposed = true;
    this._stopRenderLoop();

    if (this._observer) {
      this._observer.disconnect();
    }

    window.removeEventListener('resize', this._resizeHandler);

    if (this.controls) this.controls.dispose();

    if (this.scene) {
      this.scene.traverse((child) => {
        if (child.isMesh) {
          child.geometry?.dispose();
          if (child.material) {
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else {
              child.material.dispose();
            }
          }
        }
      });
    }

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
    }
  }
}
function initAllViewers() {
  if (window.innerWidth < 768) return;

  const containers = document.querySelectorAll('.model-viewer[data-model]');
  if (containers.length === 0) return;

  const viewers = [];
  containers.forEach((container) => {
    try {
      const viewer = new ModelViewer(container);
      viewers.push(viewer);
    } catch (err) {
      console.warn('[ModelViewer] Failed to initialize viewer:', err);
    }
  });
  window._modelViewers = viewers;
}
initAllViewers();
