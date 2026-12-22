/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CubeState, MoveSpec } from '../../cube/engine';
import { COLOR_SCHEMES, ENVIRONMENT_PRESETS } from '../../cube/palettes';
import { CubeSettings, FaceKey } from '../../types';

export type CameraPreset = 'iso' | 'front' | 'back' | 'top' | 'bottom' | 'left' | 'right';

export interface ActiveTurnAnimation {
  spec: MoveSpec;
  onComplete: () => void;
}

export interface Cube3DProps {
  cubeState: CubeState;
  settings: CubeSettings;
  exploded?: number; // 0..1
  highlightedIds?: string[];
  selectedCubieId?: string | null;
  onSelectCubie?: (cubieId: string | null) => void;
  activeTurn?: ActiveTurnAnimation | null;
  cameraPreset?: { preset: CameraPreset; seq: number } | null;
  autoOrbit?: boolean;
  className?: string;
  compact?: boolean;
  onDragTurn?: (notation: string) => void;
  xrayMode?: boolean;
  floating?: boolean;
  partySpinSeq?: number;
}

const CAMERA_PRESETS: Record<CameraPreset, [number, number, number]> = {
  iso: [6.4, 4.8, 7.3],
  front: [0, 0.25, 9.4],
  back: [0, 0.25, -9.4],
  top: [0, 9.4, 0.9],
  bottom: [0, -9.4, 0.9],
  left: [-9.4, 0.25, 0],
  right: [9.4, 0.25, 0],
};

const TARGET_Y_OFFSET = -0.34;

function createFaceletShape(size: number, radius: number): THREE.Shape {
  const s = size / 2;
  const r = Math.min(radius, s * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);
  return shape;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0,0,0,0.52)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLabelSprite(text: string, color: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(15,17,22,0.78)';
  ctx.beginPath();
  ctx.arc(64, 64, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 52px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.65, 0.65, 1);
  return sprite;
}

const FACE_TRANSFORMS: Record<FaceKey, { pos: [number, number, number]; rot: [number, number, number] }> = {
  U: { pos: [0, 0.486, 0], rot: [-Math.PI / 2, 0, 0] },
  D: { pos: [0, -0.486, 0], rot: [Math.PI / 2, 0, 0] },
  F: { pos: [0, 0, 0.486], rot: [0, 0, 0] },
  B: { pos: [0, 0, -0.486], rot: [0, Math.PI, 0] },
  R: { pos: [0.486, 0, 0], rot: [0, Math.PI / 2, 0] },
  L: { pos: [-0.486, 0, 0], rot: [0, -Math.PI / 2, 0] },
};

// Reusable math objects outside render loop
const _vecA = new THREE.Vector3();
const _targetCam = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Cube3D: React.FC<Cube3DProps> = ({
  cubeState,
  settings,
  exploded = 0,
  highlightedIds = [],
  selectedCubieId = null,
  onSelectCubie,
  activeTurn = null,
  cameraPreset = null,
  autoOrbit = false,
  className = '',
  compact = false,
  onDragTurn,
  xrayMode = false,
  floating = false,
  partySpinSeq = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs holding latest React props without tearing down WebGL
  const propsRef = useRef({
    cubeState,
    settings,
    exploded,
    highlightedIds,
    selectedCubieId,
    onSelectCubie,
    onDragTurn,
    autoOrbit,
    xrayMode,
    floating,
  });
  propsRef.current = {
    cubeState,
    settings,
    exploded,
    highlightedIds,
    selectedCubieId,
    onSelectCubie,
    onDragTurn,
    autoOrbit,
    xrayMode,
    floating,
  };

  // Internal imperative API exposed from the WebGL effect
  const apiRef = useRef<{
    syncCube: () => void;
    updateAppearance: () => void;
    startTurn: (turn: ActiveTurnAnimation) => void;
    moveCameraPreset: (preset: CameraPreset) => void;
    triggerPartySpin: () => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = false;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'cube-3d-canvas');
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Rubik’s Cube viewport');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();

    // Procedural Studio Environment (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const initDist = compact ? 1.06 : 1.0;
    camera.position.set(
      CAMERA_PRESETS.iso[0] * initDist,
      CAMERA_PRESETS.iso[1] * initDist,
      CAMERA_PRESETS.iso[2] * initDist
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 16.0;
    controls.target.set(0, TARGET_Y_OFFSET, 0);

    // 3-point studio lighting rig
    const keyLight = new THREE.DirectionalLight('#FFF3E0', 2.3);
    keyLight.position.set(6, 9, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#B8D0F0', '#1E2430', 0.9);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#93C5FD', 1.15);
    rimLight.position.set(-6, 4, -7);
    scene.add(rimLight);

    // Subtle grounded contact shadow beneath cube
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 5.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.35;
    scene.add(shadowPlane);

    // Crisp flat-style showcase rings beneath the cube
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.y = -2.33;
    const outerRingGeo = new THREE.TorusGeometry(2.22, 0.04, 8, 48);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: '#FF8FAB',
      transparent: true,
      opacity: 0.72,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    pedestalGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.72, 0.025, 8, 48);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: '#72C6FF',
      transparent: true,
      opacity: 0.78,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.02;
    pedestalGroup.add(innerRing);
    scene.add(pedestalGroup);

    // Pooled 3D confetti sparkle burst (InstancedMesh, zero GC in loop)
    const SPARKLE_COUNT = 36;
    const sparkleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.04);
    const sparkleMat = new THREE.MeshBasicMaterial();
    const sparkleMesh = new THREE.InstancedMesh(sparkleGeo, sparkleMat, SPARKLE_COUNT);
    sparkleMesh.visible = false;
    sparkleMesh.frustumCulled = false;
    const sparklePalette = ['#FF8FAB', '#FFE066', '#72C6FF', '#7AE582', '#FFB36B', '#C4B5FD'];
    const _sparkleColor = new THREE.Color();
    const _sparkleDummy = new THREE.Object3D();
    const sparklePos = new Float32Array(SPARKLE_COUNT * 3);
    const sparkleVel = new Float32Array(SPARKLE_COUNT * 3);
    const sparkleRot = new Float32Array(SPARKLE_COUNT * 3);
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      _sparkleColor.set(sparklePalette[i % sparklePalette.length]);
      sparkleMesh.setColorAt(i, _sparkleColor);
    }
    if (sparkleMesh.instanceColor) sparkleMesh.instanceColor.needsUpdate = true;
    scene.add(sparkleMesh);

    // Root cube assembly
    const cubeRoot = new THREE.Group();
    scene.add(cubeRoot);

    // Internal mechanical core (visible when exploded!)
    const coreGroup = new THREE.Group();
    const coreMat = new THREE.MeshStandardMaterial({
      color: '#2B303A',
      roughness: 0.65,
      metalness: 0.25,
    });
    const axleMat = new THREE.MeshStandardMaterial({
      color: '#94A3B8',
      roughness: 0.25,
      metalness: 0.85,
    });
    const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), coreMat);
    coreGroup.add(coreSphere);
    const axleGeo = new THREE.CylinderGeometry(0.11, 0.11, 1.55, 16);
    const axleCapGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16);
    const axleAxes: { rot: [number, number, number]; dirs: [number, number, number][] }[] = [
      { rot: [0, 0, Math.PI / 2], dirs: [[1, 0, 0], [-1, 0, 0]] },
      { rot: [0, 0, 0], dirs: [[0, 1, 0], [0, -1, 0]] },
      { rot: [Math.PI / 2, 0, 0], dirs: [[0, 0, 1], [0, 0, -1]] },
    ];
    for (const a of axleAxes) {
      const rod = new THREE.Mesh(axleGeo, axleMat);
      rod.rotation.set(...a.rot);
      coreGroup.add(rod);
      for (const d of a.dirs) {
        const cap = new THREE.Mesh(axleCapGeo, axleMat);
        cap.position.set(d[0] * 0.8, d[1] * 0.8, d[2] * 0.8);
        cap.rotation.set(...a.rot);
        coreGroup.add(cap);
      }
    }
    cubeRoot.add(coreGroup);

    // Axis label sprites (optional helper)
    const labelGroup = new THREE.Group();
    const labelDefs: { text: string; pos: [number, number, number]; color: string }[] = [
      { text: 'U', pos: [0, 2.25, 0], color: '#FACC15' },
      { text: 'D', pos: [0, -2.25, 0], color: '#F1F5F9' },
      { text: 'F', pos: [0, 0, 2.25], color: '#3B82F6' },
      { text: 'B', pos: [0, 0, -2.25], color: '#22C55E' },
      { text: 'R', pos: [2.25, 0, 0], color: '#EF4444' },
      { text: 'L', pos: [-2.25, 0, 0], color: '#F97316' },
    ];
    labelDefs.forEach(({ text, pos, color }) => {
      const s = createLabelSprite(text, color);
      s.position.set(...pos);
      labelGroup.add(s);
    });
    cubeRoot.add(labelGroup);

    // Shared cubie shell geometry (rounded plastic cubie)
    const cubieShellGeo = new RoundedBoxGeometry(0.955, 0.955, 0.955, 3, 0.11);
    const faceletShape = createFaceletShape(0.81, 0.11);
    const faceletGeo = new THREE.ExtrudeGeometry(faceletShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.014,
      bevelThickness: 0.012,
    });
    faceletGeo.center();

    // Shared body material & per-color sticker materials
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: '#17191E',
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
    });

    const stickerMatCache = new Map<string, THREE.MeshPhysicalMaterial>();
    const getStickerMat = (hex: string, dimmed: boolean, selected: boolean) => {
      const { materialFinish } = propsRef.current.settings;
      const key = `${hex}_${materialFinish}_${dimmed ? 1 : 0}_${selected ? 1 : 0}`;
      let m = stickerMatCache.get(key);
      if (!m) {
        let roughness = 0.3;
        let metalness = 0.02;
        let clearcoat = 0.5;
        let clearcoatRoughness = 0.18;
        if (materialFinish === 'satin') {
          roughness = 0.36;
          clearcoat = 0.45;
          clearcoatRoughness = 0.28;
        } else if (materialFinish === 'matte') {
          roughness = 0.72;
          clearcoat = 0.05;
          clearcoatRoughness = 0.7;
        } else if (materialFinish === 'metallic') {
          roughness = 0.24;
          metalness = 0.65;
          clearcoat = 0.9;
          clearcoatRoughness = 0.1;
        }
        const col = new THREE.Color(hex);
        if (dimmed) {
          col.multiplyScalar(0.28);
          clearcoat = 0.08;
        }
        m = new THREE.MeshPhysicalMaterial({
          color: col,
          roughness,
          metalness,
          clearcoat,
          clearcoatRoughness,
          emissive: selected ? new THREE.Color('#F59E0B') : new THREE.Color('#000000'),
          emissiveIntensity: selected ? 0.32 : 0,
        });
        stickerMatCache.set(key, m);
      }
      return m;
    };

    const cubieGroups = new Map<
      string,
      {
        group: THREE.Group;
        shell: THREE.Mesh;
        stickers: Map<FaceKey, THREE.Mesh>;
      }
    >();
    const pivotGroup = new THREE.Group();
    cubeRoot.add(pivotGroup);

    const pickableMeshes: THREE.Object3D[] = [];
    const baseSpacing = 1.018;

    const rebuildCubieMeshes = () => {
      // Clear previous meshes from cubeRoot/pivotGroup
      for (const entry of cubieGroups.values()) {
        entry.group.parent?.remove(entry.group);
      }
      cubieGroups.clear();
      pickableMeshes.length = 0;

      const { cubeState: st, settings: cfg, highlightedIds: hi, selectedCubieId: sel } = propsRef.current;
      const scheme = COLOR_SCHEMES[cfg.colorScheme].colors;
      const hasHighlightFilter = hi.length > 0;
      const hiSet = new Set(hi);

      const scaleFactor = cfg.stickerStyle === 'stickerless' ? 1.055 : cfg.stickerStyle === 'minimal' ? 0.84 : 0.98;
      const expandFactor = 1 + currentExploded * 0.72;

      for (const cubie of st.cubies) {
        const g = new THREE.Group();
        g.position.set(
          cubie.pos[0] * baseSpacing * expandFactor,
          cubie.pos[1] * baseSpacing * expandFactor,
          cubie.pos[2] * baseSpacing * expandFactor
        );
        g.userData.cubieId = cubie.id;

        const isSel = sel === cubie.id;
        const isHighlighted = !hasHighlightFilter || hiSet.has(cubie.id) || isSel;

        const shell = new THREE.Mesh(cubieShellGeo, bodyMat);
        if (!isSoftwareGl) {
          shell.castShadow = true;
          shell.receiveShadow = true;
        }
        shell.userData.cubieId = cubie.id;
        g.add(shell);
        pickableMeshes.push(shell);

        const stickers = new Map<FaceKey, THREE.Mesh>();
        for (const [face, col] of Object.entries(cubie.stickers) as [FaceKey, keyof typeof scheme][]) {
          const tf = FACE_TRANSFORMS[face];
          const mat = getStickerMat(scheme[col], !isHighlighted, isSel);
          const fMesh = new THREE.Mesh(faceletGeo, mat);
          fMesh.position.set(...tf.pos);
          fMesh.rotation.set(...tf.rot);
          fMesh.scale.set(scaleFactor, scaleFactor, 1);
          fMesh.userData.cubieId = cubie.id;
          g.add(fMesh);
          pickableMeshes.push(fMesh);
          stickers.set(face, fMesh);
        }

        cubeRoot.add(g);
        cubieGroups.set(cubie.id, { group: g, shell, stickers });
      }

      // Show core clearly when exploded OR when X-Ray Ghost Core mode is on
      const xrayActive = Boolean(cfg.xrayMode || propsRef.current.xrayMode);
      coreGroup.visible = currentExploded > 0.03 || xrayActive;
      coreGroup.scale.setScalar(0.88 + currentExploded * 0.14);
    };

    let currentExploded = propsRef.current.exploded || 0;
    let activeTurnAnim: {
      spec: MoveSpec;
      elapsed: number;
      duration: number;
      affectedIds: string[];
      onComplete: () => void;
    } | null = null;
    let cameraGoal: THREE.Vector3 | null = null;

    let partySpinTime = 0;
    let sparkleTime = 0;
    let floatClock = 0;

    const triggerPartySpin = () => {
      partySpinTime = isSoftwareGl ? 0 : 0.92;
      sparkleTime = isSoftwareGl ? 0 : 1.15;
      if (!isSoftwareGl) {
        sparkleMesh.visible = true;
        for (let i = 0; i < SPARKLE_COUNT; i++) {
          const angle = (i / SPARKLE_COUNT) * Math.PI * 2 + (i % 3) * 0.25;
          const speed = 2.6 + (i % 5) * 0.65;
          sparklePos[i * 3] = Math.cos(angle) * 0.35;
          sparklePos[i * 3 + 1] = 0.2 + (i % 4) * 0.2;
          sparklePos[i * 3 + 2] = Math.sin(angle) * 0.35;
          sparkleVel[i * 3] = Math.cos(angle) * speed;
          sparkleVel[i * 3 + 1] = 2.4 + (i % 4) * 0.9;
          sparkleVel[i * 3 + 2] = Math.sin(angle) * speed;
          sparkleRot[i * 3] = (i % 5) * 0.6;
          sparkleRot[i * 3 + 1] = (i % 7) * 0.4;
          sparkleRot[i * 3 + 2] = (i % 3) * 0.5;
        }
      }
      requestRender();
    };

    const updateAppearance = () => {
      const cfg = propsRef.current.settings;
      const env = ENVIRONMENT_PRESETS[cfg.environment];
      const isDark = cfg.theme === 'dark';
      const xrayActive = Boolean(cfg.xrayMode || propsRef.current.xrayMode);

      keyLight.color.set(env.keyColor);
      keyLight.intensity = env.keyIntensity;
      hemiLight.color.set(env.fillSky);
      hemiLight.groundColor.set(isDark ? env.fillGround : '#CBD5E1');
      hemiLight.intensity = isDark ? env.fillIntensity : env.fillIntensity * 1.15;
      rimLight.color.set(env.rimColor);
      rimLight.intensity = env.rimIntensity;

      bodyMat.color.set(isDark ? '#151929' : '#1B2234');
      bodyMat.transparent = xrayActive;
      bodyMat.opacity = xrayActive ? 0.22 : 1.0;
      bodyMat.depthWrite = !xrayActive;
      bodyMat.needsUpdate = true;

      outerRingMat.color.set(isDark ? '#FFE066' : '#FF8FAB');
      outerRingMat.opacity = isDark ? 0.55 : 0.68;
      innerRingMat.color.set('#72C6FF');
      innerRingMat.opacity = isDark ? 0.6 : 0.72;
      pedestalGroup.position.y = -2.26 * cfg.cubeSize;
      pedestalGroup.scale.setScalar(cfg.cubeSize);

      labelGroup.visible = cfg.showAxisLabels;
      cubeRoot.scale.setScalar(cfg.cubeSize);
      (shadowPlane.material as THREE.MeshBasicMaterial).opacity = isDark ? 0.28 : 0.1;
      shadowPlane.position.y = -2.28 * cfg.cubeSize;

      rebuildCubieMeshes();
    };

    // Direct 3D raycast drag-to-twist + click-to-inspect
    const AXIS_VECS: [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 1),
    ];
    const MOVE_MAP: Record<string, { cwBase: string; cwDir: number; ccwBase: string; midBase: string; midCwDir: number }> = {
      x: { cwBase: 'L', cwDir: 1, ccwBase: 'R', midBase: 'M', midCwDir: 1 },
      y: { cwBase: 'D', cwDir: 1, ccwBase: 'U', midBase: 'E', midCwDir: 1 },
      z: { cwBase: 'B', cwDir: 1, ccwBase: 'F', midBase: 'S', midCwDir: -1 },
    };

    let dragState: {
      active: boolean;
      didTurn: boolean;
      startX: number;
      startY: number;
      hitPoint: THREE.Vector3;
      normalAxisIdx: number;
      normalSign: number;
      cubiePos: [number, number, number];
    } | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointerNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      return rect;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (!propsRef.current.onDragTurn) return;

      updatePointerNdc(e);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(pickableMeshes, false);
      if (hits.length > 0 && hits[0].face) {
        const hit = hits[0];
        const hitFace = hit.face!;
        const cid = hit.object.userData.cubieId as string | undefined;
        const cubie = propsRef.current.cubeState.cubies.find((c) => c.id === cid);
        if (!cubie) return;

        // World-space face normal snapped to principal cube axis
        const worldNormal = hitFace.normal
          .clone()
          .transformDirection(hit.object.matrixWorld)
          .normalize();
        const ax = Math.abs(worldNormal.x);
        const ay = Math.abs(worldNormal.y);
        const az = Math.abs(worldNormal.z);
        let normalAxisIdx = 2;
        let normalSign = Math.sign(worldNormal.z) || 1;
        if (ax >= ay && ax >= az) {
          normalAxisIdx = 0;
          normalSign = Math.sign(worldNormal.x) || 1;
        } else if (ay >= ax && ay >= az) {
          normalAxisIdx = 1;
          normalSign = Math.sign(worldNormal.y) || 1;
        }

        dragState = {
          active: true,
          didTurn: false,
          startX: e.clientX,
          startY: e.clientY,
          hitPoint: hit.point.clone(),
          normalAxisIdx,
          normalSign,
          cubiePos: [...cubie.pos] as [number, number, number],
        };
        controls.enabled = false;
        renderer.domElement.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState || !dragState.active || dragState.didTurn) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (Math.hypot(dx, dy) < 12) return;

      const dragLen = Math.hypot(dx, dy);
      const udx = dx / dragLen;
      const udy = dy / dragLen;

      // Project origin hit point to NDC -> screen
      const p0 = dragState.hitPoint.clone().project(camera);
      let bestAxisIdx = -1;
      let bestSign = 1;
      let bestDot = -1;

      for (let i = 0; i < 3; i++) {
        if (i === dragState.normalAxisIdx) continue;
        const p1 = dragState.hitPoint
          .clone()
          .addScaledVector(AXIS_VECS[i], 0.5)
          .project(camera);
        // Flip Y for screen pixels (down = positive)
        const sx = p1.x - p0.x;
        const sy = -(p1.y - p0.y);
        const sLen = Math.hypot(sx, sy);
        if (sLen < 1e-4) continue;
        const dot = (sx / sLen) * udx + (sy / sLen) * udy;
        if (Math.abs(dot) > bestDot) {
          bestDot = Math.abs(dot);
          bestAxisIdx = i;
          bestSign = dot >= 0 ? 1 : -1;
        }
      }

      if (bestAxisIdx !== -1 && propsRef.current.onDragTurn) {
        const nVec = AXIS_VECS[dragState.normalAxisIdx].clone().multiplyScalar(dragState.normalSign);
        const dVec = AXIS_VECS[bestAxisIdx].clone().multiplyScalar(bestSign);
        const rotVec = new THREE.Vector3().crossVectors(nVec, dVec);

        const rx = Math.round(rotVec.x);
        const ry = Math.round(rotVec.y);
        const rz = Math.round(rotVec.z);

        let rotAxis: 'x' | 'y' | 'z' = 'x';
        let rotDir = rx;
        let rotAxisIdx = 0;
        if (Math.abs(ry) > 0) {
          rotAxis = 'y';
          rotDir = ry;
          rotAxisIdx = 1;
        } else if (Math.abs(rz) > 0) {
          rotAxis = 'z';
          rotDir = rz;
          rotAxisIdx = 2;
        }

        const layer = dragState.cubiePos[rotAxisIdx];
        const map = MOVE_MAP[rotAxis];
        let base = map.midBase;
        let cwDir = map.midCwDir;
        if (layer === 1) {
          base = map.ccwBase;
          cwDir = -1;
        } else if (layer === -1) {
          base = map.cwBase;
          cwDir = 1;
        }
        const notation = rotDir === cwDir ? base : `${base}'`;
        dragState.didTurn = true;
        propsRef.current.onDragTurn(notation);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasDragTurn = dragState?.didTurn ?? false;
      if (dragState) {
        dragState = null;
        controls.enabled = true;
        renderer.domElement.style.cursor = 'grab';
      }
      if (wasDragTurn) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return;
      if (!propsRef.current.onSelectCubie) return;
      updatePointerNdc(e);
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(pickableMeshes, false);
      if (hits.length > 0) {
        const cid = hits[0].object.userData.cubieId as string | undefined;
        propsRef.current.onSelectCubie(cid ?? null);
      } else {
        propsRef.current.onSelectCubie(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Cancel camera glide when user orbits manually
    const onControlsStart = () => {
      cameraGoal = null;
    };
    controls.addEventListener('start', onControlsStart);

    // Coalesced on-demand rendering loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 65);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        renderDirty = false;

        let needsMore = false;

        // Smooth exploded-view transition
        const targetExploded = propsRef.current.exploded || 0;
        if (Math.abs(currentExploded - targetExploded) > 0.002) {
          currentExploded = THREE.MathUtils.damp(currentExploded, targetExploded, 8, dt);
          if (Math.abs(currentExploded - targetExploded) <= 0.002) currentExploded = targetExploded;
          const expandFactor = 1 + currentExploded * 0.72;
          for (const cubie of propsRef.current.cubeState.cubies) {
            const entry = cubieGroups.get(cubie.id);
            if (!entry) continue;
            entry.group.position.set(
              cubie.pos[0] * baseSpacing * expandFactor,
              cubie.pos[1] * baseSpacing * expandFactor,
              cubie.pos[2] * baseSpacing * expandFactor
            );
          }
          const xrayActive = Boolean(propsRef.current.settings.xrayMode || propsRef.current.xrayMode);
          coreGroup.visible = currentExploded > 0.03 || xrayActive;
          coreGroup.scale.setScalar(0.88 + currentExploded * 0.14);
          needsMore = true;
        }

        // Joyful celebratory 360° party spin & bounce
        if (partySpinTime > 0) {
          partySpinTime = Math.max(0, partySpinTime - dt);
          const p = 1 - partySpinTime / 0.92;
          const eased = 1 - Math.pow(1 - p, 3);
          cubeRoot.rotation.y = eased * Math.PI * 2;
          cubeRoot.rotation.x = Math.sin(p * Math.PI) * 0.34;
          cubeRoot.position.y = Math.sin(p * Math.PI) * 0.48;
          if (partySpinTime === 0) {
            cubeRoot.rotation.set(0, 0, 0);
            cubeRoot.position.y = 0;
          } else {
            needsMore = true;
          }
        } else if (!isSoftwareGl && propsRef.current.floating && !activeTurnAnim) {
          floatClock += dt;
          cubeRoot.position.y = Math.sin(floatClock * 2.1) * 0.12;
          cubeRoot.rotation.z = Math.sin(floatClock * 1.3) * 0.03;
          needsMore = true;
        } else {
          cubeRoot.position.y = 0;
          cubeRoot.rotation.z = 0;
        }

        // Pooled 3D confetti sparkles
        if (sparkleTime > 0) {
          sparkleTime = Math.max(0, sparkleTime - dt);
          const sScale = Math.min(1, sparkleTime / 0.4);
          for (let i = 0; i < SPARKLE_COUNT; i++) {
            sparkleVel[i * 3 + 1] -= 7.8 * dt;
            sparklePos[i * 3] += sparkleVel[i * 3] * dt;
            sparklePos[i * 3 + 1] += sparkleVel[i * 3 + 1] * dt;
            sparklePos[i * 3 + 2] += sparkleVel[i * 3 + 2] * dt;
            sparkleRot[i * 3] += 5.5 * dt;
            sparkleRot[i * 3 + 1] += 4.2 * dt;
            _sparkleDummy.position.set(
              sparklePos[i * 3],
              sparklePos[i * 3 + 1],
              sparklePos[i * 3 + 2]
            );
            _sparkleDummy.rotation.set(
              sparkleRot[i * 3],
              sparkleRot[i * 3 + 1],
              sparkleRot[i * 3 + 2]
            );
            _sparkleDummy.scale.setScalar(sScale);
            _sparkleDummy.updateMatrix();
            sparkleMesh.setMatrixAt(i, _sparkleDummy.matrix);
          }
          sparkleMesh.instanceMatrix.needsUpdate = true;
          if (sparkleTime === 0) {
            sparkleMesh.visible = false;
          } else {
            needsMore = true;
          }
        }

        // Active face-turn animation
        if (activeTurnAnim) {
          activeTurnAnim.elapsed += dt;
          const t = Math.min(1, activeTurnAnim.elapsed / activeTurnAnim.duration);
          // Smooth cubic ease-out
          const eased = 1 - Math.pow(1 - t, 3);
          const ang = activeTurnAnim.spec.angle * eased;
          pivotGroup.rotation.set(
            activeTurnAnim.spec.axis === 'x' ? ang : 0,
            activeTurnAnim.spec.axis === 'y' ? ang : 0,
            activeTurnAnim.spec.axis === 'z' ? ang : 0
          );
          if (t >= 1) {
            const finished = activeTurnAnim;
            activeTurnAnim = null;
            // Reparent back to cubeRoot and reset pivot
            for (const cid of finished.affectedIds) {
              const entry = cubieGroups.get(cid);
              if (entry) cubeRoot.add(entry.group);
            }
            pivotGroup.rotation.set(0, 0, 0);
            finished.onComplete();
          } else {
            needsMore = true;
          }
        }

        // Smooth camera preset transition
        if (cameraGoal) {
          const factor = 1 - Math.exp(-7 * dt);
          camera.position.lerp(cameraGoal, factor);
          controls.target.lerp(_vecA.set(0, TARGET_Y_OFFSET, 0), factor);
          if (camera.position.distanceTo(cameraGoal) < 0.03) {
            camera.position.copy(cameraGoal);
            cameraGoal = null;
          } else {
            needsMore = true;
          }
        }

        // Gentle optional auto-orbit (disabled on software WebGL for fast screenshots)
        if (!isSoftwareGl && propsRef.current.autoOrbit && !activeTurnAnim && !cameraGoal) {
          controls.autoRotate = true;
          controls.autoRotateSpeed = 0.7;
          needsMore = true;
        } else {
          controls.autoRotate = false;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    controls.addEventListener('change', requestRender);

    const startTurn = (turn: ActiveTurnAnimation) => {
      // Cancel any prior turn cleanly
      if (activeTurnAnim) {
        const prev = activeTurnAnim;
        activeTurnAnim = null;
        for (const cid of prev.affectedIds) {
          const entry = cubieGroups.get(cid);
          if (entry) cubeRoot.add(entry.group);
        }
        pivotGroup.rotation.set(0, 0, 0);
        prev.onComplete();
      }
      // Re-sync positions first
      rebuildCubieMeshes();

      const axisIdx = turn.spec.axis === 'x' ? 0 : turn.spec.axis === 'y' ? 1 : 2;
      const affectedIds: string[] = [];
      for (const cubie of propsRef.current.cubeState.cubies) {
        if (turn.spec.layers.includes(cubie.pos[axisIdx])) {
          const entry = cubieGroups.get(cubie.id);
          if (entry) {
            pivotGroup.add(entry.group);
            affectedIds.push(cubie.id);
          }
        }
      }
      pivotGroup.rotation.set(0, 0, 0);

      const speedMult = Math.max(0.4, Math.min(3, propsRef.current.settings.animationSpeed || 1));
      const baseDur = Math.abs(turn.spec.quarterTurns) === 2 ? 0.24 : 0.165;
      const duration = isSoftwareGl ? 0.01 : baseDur / speedMult;

      activeTurnAnim = {
        spec: turn.spec,
        elapsed: 0,
        duration,
        affectedIds,
        onComplete: turn.onComplete,
      };
      requestRender();
    };

    const moveCameraPreset = (preset: CameraPreset) => {
      const p = CAMERA_PRESETS[preset];
      const dist = compact ? 1.06 : 1.0;
      _targetCam.set(p[0] * dist, p[1] * dist, p[2] * dist);
      if (isSoftwareGl) {
        camera.position.copy(_targetCam);
        controls.target.set(0, TARGET_Y_OFFSET, 0);
        controls.update();
        cameraGoal = null;
      } else {
        cameraGoal = _targetCam.clone();
      }
      requestRender();
    };

    apiRef.current = {
      syncCube: () => {
        if (!activeTurnAnim) {
          rebuildCubieMeshes();
        }
        requestRender();
      },
      updateAppearance: () => {
        updateAppearance();
        requestRender();
      },
      startTurn,
      moveCameraPreset,
      triggerPartySpin,
      requestRender,
    };

    // Initial draw
    updateAppearance();
    requestRender();

    // Responsive resizing via ResizeObserver
    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 10 && h > 10) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          requestRender();
        }
      }
    });
    resizeObs.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      cubieShellGeo.dispose();
      faceletGeo.dispose();
      axleGeo.dispose();
      axleCapGeo.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      sparkleGeo.dispose();
      bodyMat.dispose();
      coreMat.dispose();
      axleMat.dispose();
      outerRingMat.dispose();
      innerRingMat.dispose();
      sparkleMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      for (const m of stickerMatCache.values()) m.dispose();
      stickerMatCache.clear();
      renderer.dispose();
      apiRef.current = null;
    };
  }, []);

  // Sync state & highlight updates
  useEffect(() => {
    apiRef.current?.syncCube();
  }, [cubeState, highlightedIds, selectedCubieId]);

  // Sync settings & visual appearance
  useEffect(() => {
    apiRef.current?.updateAppearance();
  }, [settings]);

  // Trigger exploded view damping
  useEffect(() => {
    apiRef.current?.requestRender();
  }, [exploded]);

  // Trigger animated face turn
  useEffect(() => {
    if (activeTurn) {
      apiRef.current?.startTurn(activeTurn);
    }
  }, [activeTurn]);

  // Trigger camera preset transition
  useEffect(() => {
    if (cameraPreset) {
      apiRef.current?.moveCameraPreset(cameraPreset.preset);
    }
  }, [cameraPreset]);

  // Trigger X-Ray / floating updates
  useEffect(() => {
    apiRef.current?.updateAppearance();
  }, [xrayMode, floating]);

  // Trigger celebratory 360° party spin & sparkle burst
  useEffect(() => {
    if (partySpinSeq > 0) {
      apiRef.current?.triggerPartySpin();
    }
  }, [partySpinSeq]);

  if (webglError) {
    return (
      <div
        className={`flex flex-col items-center justify-center border-2 border-[#1B2234] dark:border-white/20 bg-[#FFF9ED] dark:bg-[#1D243C] p-8 text-center ${className}`}
      >
        <svg viewBox="0 0 120 120" className="w-24 h-24 mb-4" aria-hidden="true">
          <polygon points="60,12 104,36 60,60 16,36" fill="#FACC15" stroke="#0B0D11" strokeWidth="3" />
          <polygon points="16,36 60,60 60,108 16,84" fill="#2563EB" stroke="#0B0D11" strokeWidth="3" />
          <polygon points="60,60 104,36 104,84 60,108" fill="#DC2626" stroke="#0B0D11" strokeWidth="3" />
        </svg>
        <p className="font-display text-base font-semibold">3D WebGL view unavailable</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-xs">
          Your browser context paused WebGL rendering. All cube controls, lessons, algorithms, and solver features remain fully active.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={`w-full h-full relative select-none touch-none cursor-grab active:cursor-grabbing ${className}`}
      data-testid="cube-3d-container"
    />
  );
};
