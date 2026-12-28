import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// Configurable depth estimation & smoothing parameters
export const POINT_CLOUD_CONFIG = {
  depthStrength: 0.35, // Subtle, natural 3D depth scale relative to XY
  depthPercentileLow: 0.03, // Lower percentile for depth outlier clamping
  depthPercentileHigh: 0.97, // Upper percentile for depth outlier clamping
  gridResolution: 72, // Spatial XY grid size for neighbour depth smoothing
  smoothPasses: 2, // Number of 3x3 neighbourhood smoothing passes
  smoothBlend: 0.72, // 0 = raw depth, 1 = full local-neighbourhood smoothed depth
  silhouetteOutlierDelta: 0.14, // Max allowed Z jump relative to local neighbours
};

// Shared cache so all 5 player point clouds switch instantaneously
const playerCache = new Map();

async function loadPlayerBuffers(dir) {
  if (playerCache.has(dir)) return playerCache.get(dir);

  const [meta, posBuf, colBuf] = await Promise.all([
    fetch(`${dir}/metadata.json`).then((r) => r.json()),
    fetch(`${dir}/positions.bin`).then((r) => r.arrayBuffer()),
    fetch(`${dir}/colours.bin`).then((r) => r.arrayBuffer()),
  ]);

  const rawPos = new Float32Array(posBuf);
  const colours = new Uint8Array(colBuf);
  const count = meta.particle_count || rawPos.length / 3;

  // 1. Compute XY bounds (preserving original proportions) and collect Z for percentile clamping
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  const zWork = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const x = rawPos[i * 3];
    const y = rawPos[i * 3 + 1];
    const z = rawPos[i * 3 + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    zWork[i] = z;
  }

  // 2. Percentile-based depth outlier clamping
  const zSorted = Float32Array.from(zWork).sort();
  const lowIdx = Math.max(0, Math.floor(count * POINT_CLOUD_CONFIG.depthPercentileLow));
  const highIdx = Math.min(count - 1, Math.floor(count * POINT_CLOUD_CONFIG.depthPercentileHigh));
  const zLow = zSorted[lowIdx];
  const zHigh = zSorted[highIdx];
  const zRange = Math.max(1e-5, zHigh - zLow);
  const zMid = (zLow + zHigh) / 2;

  for (let i = 0; i < count; i++) {
    if (zWork[i] < zLow) zWork[i] = zLow;
    else if (zWork[i] > zHigh) zWork[i] = zHigh;
  }

  // 3. Spatial XY grid depth smoothing to remove sudden depth jumps & silhouette ghost outlines
  const G = POINT_CLOUD_CONFIG.gridResolution;
  const spanX = Math.max(1e-5, maxX - minX);
  const spanY = Math.max(1e-5, maxY - minY);
  const cellIndex = new Int32Array(count);
  const cellSumZ = new Float32Array(G * G);
  const cellCount = new Int32Array(G * G);

  for (let i = 0; i < count; i++) {
    const gx = Math.min(G - 1, Math.max(0, Math.floor(((rawPos[i * 3] - minX) / spanX) * G)));
    const gy = Math.min(G - 1, Math.max(0, Math.floor(((rawPos[i * 3 + 1] - minY) / spanY) * G)));
    const cIdx = gy * G + gx;
    cellIndex[i] = cIdx;
    cellSumZ[cIdx] += zWork[i];
    cellCount[cIdx] += 1;
  }

  // Multi-pass 3x3 neighbourhood smoothing on the spatial depth grid
  let gridZ = new Float32Array(G * G);
  for (let c = 0; c < G * G; c++) {
    gridZ[c] = cellCount[c] > 0 ? cellSumZ[c] / cellCount[c] : zMid;
  }

  for (let pass = 0; pass < POINT_CLOUD_CONFIG.smoothPasses; pass++) {
    const nextGridZ = new Float32Array(G * G);
    for (let gy = 0; gy < G; gy++) {
      for (let gx = 0; gx < G; gx++) {
        let sum = 0;
        let wSum = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = gy + dy;
          if (ny < 0 || ny >= G) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = gx + dx;
            if (nx < 0 || nx >= G) continue;
            const nIdx = ny * G + nx;
            const cnt = cellCount[nIdx];
            if (cnt > 0) {
              const weight = dx === 0 && dy === 0 ? cnt * 2 : cnt;
              sum += gridZ[nIdx] * weight;
              wSum += weight;
            }
          }
        }
        const cIdx = gy * G + gx;
        nextGridZ[cIdx] = wSum > 0 ? sum / wSum : gridZ[cIdx];
      }
    }
    gridZ = nextGridZ;
  }

  const maxDelta = POINT_CLOUD_CONFIG.silhouetteOutlierDelta * zRange;
  const blend = POINT_CLOUD_CONFIG.smoothBlend;

  for (let i = 0; i < count; i++) {
    const cIdx = cellIndex[i];
    const localZ = gridZ[cIdx];
    const r = colours[i * 3];
    const g = colours[i * 3 + 1];
    const b = colours[i * 3 + 2];
    const luma = (r + g + b) / 3;

    // Dark isolated fringe particles snap to local body depth so they don't form ghost outlines
    if (cellCount[cIdx] <= 2 && luma < 42) {
      zWork[i] = localZ;
    } else {
      let smoothed = zWork[i] * (1 - blend) + localZ * blend;
      const diff = smoothed - localZ;
      if (diff > maxDelta) smoothed = localZ + maxDelta;
      else if (diff < -maxDelta) smoothed = localZ - maxDelta;
      zWork[i] = smoothed;
    }
  }

  // 4. Center & scale proportionally
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const maxSpan = Math.max(spanX, spanY, 0.001);
  const scale = 2.05 / maxSpan;

  const positions = new Float32Array(count * 3);
  const normColours = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    positions[i3] = (rawPos[i3] - cx) * scale;
    positions[i3 + 1] = (rawPos[i3 + 1] - cy) * scale;
    positions[i3 + 2] = (zWork[i] - zMid) * scale * POINT_CLOUD_CONFIG.depthStrength;

    normColours[i3] = colours[i3] / 255;
    normColours[i3 + 1] = colours[i3 + 1] / 255;
    normColours[i3 + 2] = colours[i3 + 2] / 255;

    scatter[i3] = (Math.random() - 0.5) * 1.4;
    scatter[i3 + 1] = (Math.random() - 0.5) * 1.4;
    scatter[i3 + 2] = (Math.random() - 0.5) * 1.4;
  }

  const data = { count, positions, normColours, scatter };
  playerCache.set(dir, data);
  return data;
}

export default function PlayerPointCloud({ dir, allDirs = [], progressRef }) {
  const mountRef = useRef(null);
  const dirRef = useRef(dir);
  const meshRef = useRef(null);
  const morphStateRef = useRef({
    initialized: false,
    count: 0,
    curPos: null,
    curCol: null,
    targetPos: null,
    targetCol: null,
    morphActive: false,
    morphPulse: 0,
  });

  // Pre-warm all 5 players in background on first mount
  useEffect(() => {
    allDirs.forEach((d) => {
      loadPlayerBuffers(d).catch(() => {});
    });
  }, [allDirs]);

  // Trigger smooth 3D particle morph when dir changes to another player
  useEffect(() => {
    dirRef.current = dir;
    let cancelled = false;

    loadPlayerBuffers(dir)
      .then((data) => {
        if (cancelled || dirRef.current !== dir) return;
        const st = morphStateRef.current;
        const mesh = meshRef.current;

        if (!st.initialized) {
          st.initialized = true;
          st.count = data.count;
          st.curPos = new Float32Array(data.positions.length);
          st.curCol = new Float32Array(data.normColours);

          // Start slightly scattered so particles assemble into the first player
          for (let i = 0; i < data.positions.length; i++) {
            st.curPos[i] = data.positions[i] + data.scatter[i] * 0.65;
          }

          st.targetPos = data.positions;
          st.targetCol = data.normColours;
          st.morphActive = true;
          st.morphPulse = 0.35;

          if (mesh) {
            const geo = mesh.geometry;
            geo.setAttribute('position', new THREE.BufferAttribute(st.curPos, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(st.curCol, 3));
            geo.setAttribute('aScatter', new THREE.BufferAttribute(data.scatter, 3));
            geo.computeBoundingSphere();
          }
        } else {
          // Morph existing 50k particles smoothly into the next player
          st.targetPos = data.positions;
          st.targetCol = data.normColours;
          st.morphActive = true;
          st.morphPulse = 0.45;
        }
      })
      .catch((err) => console.error('Failed to load player point cloud:', err));

    return () => {
      cancelled = true;
    };
  }, [dir]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = null;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const geometry = new THREE.BufferGeometry();
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uPointSize: { value: 3.6 },
        uDisperse: { value: 0.0 },
        uTime: { value: 0.0 },
      },
      vertexShader: `
        attribute vec3 color;
        attribute vec3 aScatter;
        varying vec3 vColor;
        uniform float uPixelRatio;
        uniform float uPointSize;
        uniform float uDisperse;
        uniform float uTime;

        void main() {
          vColor = color;
          vec3 displaced = position + aScatter * uDisperse;
          displaced.z += sin(position.y * 4.0 + uTime * 1.8) * 0.012;
          vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = uPointSize * uPixelRatio * (3.0 / max(0.5, -mvPosition.z));
        }
      `,
      fragmentShader: `
        varying vec3 vColor;

        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.12, d);
          gl_FragColor = vec4(vColor, alpha * 0.96);
        }
      `,
    });

    const pointsMesh = new THREE.Points(geometry, material);
    meshRef.current = pointsMesh;
    group.add(pointsMesh);

    if (morphStateRef.current.initialized) {
      const st = morphStateRef.current;
      geometry.setAttribute('position', new THREE.BufferAttribute(st.curPos, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(st.curCol, 3));
    }

    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointerOffsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.3;
      pointerOffsetY = -((e.clientY - rect.top) / rect.height - 0.5) * 0.18;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();

    let isVisible = true;
    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    io.observe(container);

    const animate = () => {
      if (disposed) return;
      if (!isVisible) {
        rafId = requestAnimationFrame(animate);
        return;
      }

      const elapsed = clock.getElapsedTime();
      const p = Math.max(0, Math.min(1, progressRef?.current ?? 0.5));

      // Scrubbed 3D pan as user scrolls through the locked theme
      const targetRotY = (p - 0.5) * 0.58 + pointerOffsetX;
      const targetRotX = pointerOffsetY;

      group.rotation.y += (targetRotY - group.rotation.y) * 0.1;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.1;

      // Subtle assembly on entry (0..0.14) and gentle dispersion on exit (0.86..1.0)
      let disperse = 0;
      if (p < 0.14) disperse = (1 - p / 0.14) * 0.45;
      else if (p > 0.86) disperse = ((p - 0.86) / 0.14) * 0.45;

      const st = morphStateRef.current;
      if (st.morphActive && st.curPos && st.targetPos) {
        let maxDiff = 0;
        const len = st.curPos.length;
        for (let i = 0; i < len; i++) {
          const dp = st.targetPos[i] - st.curPos[i];
          st.curPos[i] += dp * 0.13;
          st.curCol[i] += (st.targetCol[i] - st.curCol[i]) * 0.13;
          const adp = dp < 0 ? -dp : dp;
          if (adp > maxDiff) maxDiff = adp;
        }
        if (geometry.attributes.position) geometry.attributes.position.needsUpdate = true;
        if (geometry.attributes.color) geometry.attributes.color.needsUpdate = true;
        st.morphPulse *= 0.88;
        if (maxDiff < 0.002 && st.morphPulse < 0.01) {
          st.morphActive = false;
        }
      }

      const totalDisperse = disperse + (st.morphPulse || 0);
      material.uniforms.uDisperse.value += (totalDisperse - material.uniforms.uDisperse.value) * 0.16;
      material.uniforms.uTime.value = elapsed;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef]);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
}
