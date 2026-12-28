import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

gsap.registerPlugin(ScrollTrigger);

function createProceduralTrophy() {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector2(0.0, -0.55),
    new THREE.Vector2(0.32, -0.55),
    new THREE.Vector2(0.26, -0.35),
    new THREE.Vector2(0.14, -0.15),
    new THREE.Vector2(0.12, 0.05),
    new THREE.Vector2(0.26, 0.25),
    new THREE.Vector2(0.46, 0.65),
    new THREE.Vector2(0.58, 1.15),
    new THREE.Vector2(0.62, 1.22),
    new THREE.Vector2(0.54, 1.22),
    new THREE.Vector2(0.46, 0.72),
    new THREE.Vector2(0.0, 0.32),
  ];
  const mat = new THREE.MeshBasicMaterial();
  group.add(new THREE.Mesh(new THREE.LatheGeometry(points, 48), mat));

  [-1, 1].forEach((dir) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.56, 1.05, 0),
      new THREE.Vector3(dir * 0.95, 0.98, 0),
      new THREE.Vector3(dir * 0.96, 0.52, 0),
      new THREE.Vector3(dir * 0.68, 0.32, 0),
      new THREE.Vector3(dir * 0.28, 0.22, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.048, 16, false), mat));
  });

  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.32, 32), mat);
  base1.position.y = -0.71;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.16, 32), mat);
  base2.position.y = -1.03;
  group.add(base2);

  return group;
}

function createParticleTexture(soft = true) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, soft ? 2 : 6, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.38, soft ? 'rgba(255, 232, 163, 0.85)' : 'rgba(255, 255, 255, 0.9)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function buildPointCloudFromObject(sourceObj, targetCount = 16000) {
  sourceObj.updateMatrixWorld(true);

  const rawPoints = [];
  const tempVec = new THREE.Vector3();

  sourceObj.traverse((child) => {
    if (!child.isMesh || !child.geometry?.attributes?.position) return;
    const posAttr = child.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      tempVec.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
      rawPoints.push(tempVec.x, tempVec.y, tempVec.z);
    }
  });

  const totalAvailable = rawPoints.length / 3;
  const count = Math.min(targetCount, Math.max(1, totalAvailable));
  const step = Math.max(1, Math.floor(totalAvailable / count));

  const box = new THREE.Box3();
  const sampled = [];
  for (let i = 0; i < totalAvailable && sampled.length / 3 < count; i += step) {
    const x = rawPoints[i * 3];
    const y = rawPoints[i * 3 + 1];
    const z = rawPoints[i * 3 + 2];
    sampled.push(x, y, z);
    box.expandByPoint(tempVec.set(x, y, z));
  }

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const scale = 2.85 / (Math.max(size.x, size.y, size.z) || 1);

  const finalCount = sampled.length / 3;
  const positions = new Float32Array(finalCount * 3);
  const restPositions = new Float32Array(finalCount * 3);
  const scatterDirs = new Float32Array(finalCount * 3);
  const colors = new Float32Array(finalCount * 3);

  const goldTop = new THREE.Color('#fff2b2');
  const goldMid = new THREE.Color('#e6b333');
  const goldBase = new THREE.Color('#a36f14');
  const tmpColor = new THREE.Color();

  for (let i = 0; i < finalCount; i++) {
    const nx = (sampled[i * 3] - center.x) * scale;
    const ny = (sampled[i * 3 + 1] - center.y) * scale;
    const nz = (sampled[i * 3 + 2] - center.z) * scale;

    positions[i * 3] = nx;
    positions[i * 3 + 1] = ny;
    positions[i * 3 + 2] = nz;

    restPositions[i * 3] = nx;
    restPositions[i * 3 + 1] = ny;
    restPositions[i * 3 + 2] = nz;

    const dir = new THREE.Vector3(
      nx + (Math.random() - 0.5) * 0.9,
      ny * 0.5 + (Math.random() - 0.5) * 0.9,
      nz + (Math.random() - 0.5) * 0.9
    ).normalize();

    const mag = 0.55 + Math.random() * 0.75;
    scatterDirs[i * 3] = dir.x * mag;
    scatterDirs[i * 3 + 1] = dir.y * mag;
    scatterDirs[i * 3 + 2] = dir.z * mag;

    const hNorm = Math.max(0, Math.min(1, (ny + 1.4) / 2.8));
    if (hNorm > 0.55) {
      tmpColor.lerpColors(goldMid, goldTop, (hNorm - 0.55) / 0.45);
    } else {
      tmpColor.lerpColors(goldBase, goldMid, hNorm / 0.55);
    }
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.042,
    map: createParticleTexture(true),
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const pointsMesh = new THREE.Points(geometry, material);
  pointsMesh.userData = { restPositions, scatterDirs, finalCount };
  return pointsMesh;
}

/**
 * Structured 3D Point-Cloud Ribbon:
 * Distinguishable from the trophy via finer lattice spacing, crisp edge highlights,
 * and handle-to-tip color wave propagation.
 */
function createPointRibbon(side, initialHex, dotTex) {
  const lengthSegs = 68;
  const widthCols = 7;
  const totalPts = (lengthSegs + 1) * widthCols;

  const positions = new Float32Array(totalPts * 3);
  const colors = new Float32Array(totalPts * 3);
  const c = new THREE.Color(initialHex);

  for (let i = 0; i < totalPts; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.048,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  points.userData = {
    side,
    lengthSegs,
    widthCols,
    prevColor: c.clone(),
    targetColor: c.clone(),
    waveProgress: 1,
  };
  return points;
}

function updatePointRibbon(points, time, dt) {
  const { side, lengthSegs, widthCols, prevColor, targetColor } = points.userData;
  const pos = points.geometry.attributes.position;
  const col = points.geometry.attributes.color;

  if (points.userData.waveProgress < 1) {
    points.userData.waveProgress = Math.min(1, points.userData.waveProgress + dt * 1.25);
  }
  const wave = points.userData.waveProgress;

  const anchorX = side * 0.88;
  const anchorY = 0.72;
  const length = 3.1;
  const tmpColor = new THREE.Color();
  const edgeHighlight = new THREE.Color('#ffffff');

  for (let i = 0; i <= lengthSegs; i++) {
    const u = i / lengthSegs; // 0 at handle -> 1 at tip
    const taper = 1 - u * 0.3;
    const halfWidth = 0.16 * taper;

    const sCurve = Math.sin(u * Math.PI * 1.35) * 0.42;
    const waveX = Math.sin(u * 4.4 - time * 2.2 + side * 0.8) * 0.25 * u;
    const cx = anchorX + side * (u * 1.1 + sCurve) + waveX;

    const cy =
      anchorY -
      Math.pow(u, 1.25) * length * 0.68 +
      Math.cos(u * 4.8 - time * 2.5) * 0.13 * u;

    const cz =
      Math.sin(u * 5.2 - time * 2.7 + side * 1.6) * 0.36 * u +
      Math.cos(u * 2.6 + time * 1.4) * 0.16 * u;

    const twist = u * 2.4 + Math.sin(time * 1.8 + u * 3.2) * 0.35;
    const dirY = Math.cos(twist);
    const dirZ = Math.sin(twist);

    // Handle-to-tip color transition front
    const front = Math.max(0, Math.min(1, (wave * 1.18 - u) / 0.18));
    tmpColor.lerpColors(prevColor, targetColor, front);

    for (let j = 0; j < widthCols; j++) {
      const v = (j / (widthCols - 1)) * 2 - 1; // -1..1 across ribbon width
      const idx = i * widthCols + j;

      pos.setXYZ(
        idx,
        cx,
        cy + dirY * v * halfWidth,
        cz + dirZ * v * halfWidth
      );

      // Subtle bright rim on outer ribbon edges so it reads cleanly against the gold trophy
      const isEdge = j === 0 || j === widthCols - 1;
      if (isEdge) {
        const rim = tmpColor.clone().lerp(edgeHighlight, 0.32);
        col.setXYZ(idx, rim.r, rim.g, rim.b);
      } else {
        col.setXYZ(idx, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
  }

  pos.needsUpdate = true;
  col.needsUpdate = true;
}

/**
 * Elegant ambient point-cloud dust drifting gently behind the trophy.
 */
function createAmbientDust(dotTex) {
  const count = 200;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8.5;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
    positions[i * 3 + 2] = -1.5 - Math.random() * 2.5;
    speeds[i] = 0.2 + Math.random() * 0.45;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.032,
    map: dotTex,
    color: new THREE.Color('#f4f1ea'),
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const dust = new THREE.Points(geo, mat);
  dust.userData = { speeds, count };
  return dust;
}

export default function TrophyThreeCanvas({ winner, assembleTrigger = 0 }) {
  const mountRef = useRef(null);
  const ribbonsRef = useRef({ left: null, right: null, dust: null });
  const assemblyRef = useRef({ value: 0 });
  const scrollDisperseRef = useRef({ value: 0 });

  // Assemble trophy from scattered particles right after intro floodlight smash
  useEffect(() => {
    if (!assembleTrigger) return;
    assemblyRef.current.value = 1;
    gsap.to(assemblyRef.current, {
      value: 0,
      duration: 1.5,
      ease: 'power3.out',
    });
  }, [assembleTrigger]);

  // Trigger handle-to-tip color wave when winner changes
  useEffect(() => {
    const { left, right, dust } = ribbonsRef.current;
    if (left) {
      left.userData.prevColor.copy(left.userData.targetColor);
      left.userData.targetColor.set(winner.primary);
      left.userData.waveProgress = 0;
    }
    if (right) {
      right.userData.prevColor.copy(right.userData.targetColor);
      right.userData.targetColor.set(winner.secondary);
      right.userData.waveProgress = 0;
    }
    if (dust) {
      dust.material.color.set(winner.primary).lerp(new THREE.Color('#f4f1ea'), 0.55);
    }
  }, [winner]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 620;

    const scene = new THREE.Scene();
    // Pulled-back camera so the larger trophy + longer sweeping ribbons never clip
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 5.55);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const softDotTex = createParticleTexture(true);
    const crispDotTex = createParticleTexture(false);

    const ambientDust = createAmbientDust(softDotTex);
    scene.add(ambientDust);

    const trophyRig = new THREE.Group();
    scene.add(trophyRig);

    const scrollCtx = gsap.context(() => {
      gsap.to(scrollDisperseRef.current, {
        value: 0.9,
        ease: 'none',
        scrollTrigger: {
          trigger: '#top',
          start: '35% top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    });

    let pointCloud = buildPointCloudFromObject(createProceduralTrophy());
    trophyRig.add(pointCloud);

    const leftRibbon = createPointRibbon(-1, winner.primary, crispDotTex);
    const rightRibbon = createPointRibbon(1, winner.secondary, crispDotTex);
    trophyRig.add(leftRibbon);
    trophyRig.add(rightRibbon);
    ribbonsRef.current = { left: leftRibbon, right: rightRibbon, dust: ambientDust };

    const replacePointCloud = (loadedObj) => {
      const nextCloud = buildPointCloudFromObject(loadedObj);
      trophyRig.remove(pointCloud);
      pointCloud.geometry.dispose();
      pointCloud.material.dispose();
      pointCloud = nextCloud;
      trophyRig.add(pointCloud);
    };

    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/trophy.glb',
      (gltf) => replacePointCloud(gltf.scene),
      undefined,
      () => {
        const objLoader = new OBJLoader();
        objLoader.load('/trophy.obj', (obj) => replacePointCloud(obj), undefined, () => {});
      }
    );

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(999, 999);
    const hoverPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hoverWorld = new THREE.Vector3();
    const hoverLocal = new THREE.Vector3();
    let isHovering = false;

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.22;
    let targetRotX = 0.05;

    const dom = renderer.domElement;

    const onPointerDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = dom.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        isHovering = true;
        pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      } else {
        isHovering = false;
      }

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        targetRotY += dx * 0.012;
        targetRotX = Math.max(-0.45, Math.min(0.45, targetRotX + dy * 0.008));
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const onPointerLeave = () => {
      isHovering = false;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = null;
    const clock = new THREE.Clock();

    // Pause the 16k-particle simulation while the hero is off-screen
    let isVisible = true;
    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    io.observe(container);

    const animate = () => {
      if (!isVisible) {
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
        return;
      }
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      if (!isDragging) {
        targetRotY += 0.004;
      }

      trophyRig.rotation.y += (targetRotY - trophyRig.rotation.y) * 0.08;
      trophyRig.rotation.x += (targetRotX - trophyRig.rotation.x) * 0.08;
      trophyRig.position.y = Math.sin(elapsed * 1.4) * 0.06;

      // Ambient dust drift
      const dustPos = ambientDust.geometry.attributes.position;
      const { speeds, count } = ambientDust.userData;
      for (let i = 0; i < count; i++) {
        let y = dustPos.getY(i) + speeds[i] * dt * 0.35;
        if (y > 3.2) y = -3.2;
        dustPos.setY(i, y);
      }
      dustPos.needsUpdate = true;

      // Hover scatter & self-rebuild on trophy point cloud
      if (pointCloud?.userData?.restPositions) {
        const posAttr = pointCloud.geometry.attributes.position;
        const { restPositions, scatterDirs, finalCount } = pointCloud.userData;

        let hasLocalHover = false;
        if (isHovering) {
          raycaster.setFromCamera(pointerNDC, camera);
          if (raycaster.ray.intersectPlane(hoverPlane, hoverWorld)) {
            hoverLocal.copy(hoverWorld);
            trophyRig.worldToLocal(hoverLocal);
            hasLocalHover = true;
          }
        }

        const scatterRadius = 1.05;
        const globalDisperse = Math.min(1.4, assemblyRef.current.value * 2.2 + scrollDisperseRef.current.value * 1.4);

        for (let i = 0; i < finalCount; i++) {
          const i3 = i * 3;
          const rx = restPositions[i3];
          const ry = restPositions[i3 + 1];
          const rz = restPositions[i3 + 2];

          let tx = rx + scatterDirs[i3] * globalDisperse;
          let ty = ry + scatterDirs[i3 + 1] * globalDisperse - scrollDisperseRef.current.value * 1.4;
          let tz = rz + scatterDirs[i3 + 2] * globalDisperse;

          if (hasLocalHover) {
            const dx = rx - hoverLocal.x;
            const dy = ry - hoverLocal.y;
            const dz = rz - hoverLocal.z;
            const distSq = dx * dx + dy * dy + dz * dz;
            if (distSq < scatterRadius * scatterRadius) {
              const falloff = 1 - Math.sqrt(distSq) / scatterRadius;
              const strength = falloff * falloff * 0.95;
              tx += scatterDirs[i3] * strength;
              ty += scatterDirs[i3 + 1] * strength;
              tz += scatterDirs[i3 + 2] * strength;
            }
          }

          const lerpRate = hasLocalHover ? 0.14 : 0.075;
          posAttr.array[i3] += (tx - posAttr.array[i3]) * lerpRate;
          posAttr.array[i3 + 1] += (ty - posAttr.array[i3 + 1]) * lerpRate;
          posAttr.array[i3 + 2] += (tz - posAttr.array[i3 + 2]) * lerpRate;
        }
        posAttr.needsUpdate = true;
      }

      updatePointRibbon(leftRibbon, elapsed, dt);
      updatePointRibbon(rightRibbon, elapsed, dt);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      scrollCtx.revert();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      pointCloud.geometry.dispose();
      pointCloud.material.dispose();
      leftRibbon.geometry.dispose();
      leftRibbon.material.dispose();
      rightRibbon.geometry.dispose();
      rightRibbon.material.dispose();
      ambientDust.geometry.dispose();
      ambientDust.material.dispose();
      softDotTex.dispose();
      crispDotTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      title="Hover to scatter • Drag to rotate 3D Trophy"
      style={{
        width: '100%',
        height: 610,
        cursor: 'grab',
        position: 'relative',
      }}
    />
  );
}
