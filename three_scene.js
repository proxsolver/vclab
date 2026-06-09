/* =========================================================
   ISOLIMIT — Three.js Carbon Fiber Weave Scene
   슬라이드 13 (Team) 배경에 렌더링
   - 고성능 레이온 기반 탄소섬유(Rayon-based Carbon Fiber) 다발 형상화
   - 섬유 가닥을 따라 흐르는 에너지/열 차단 흐름(Insulation Flow) 시뮬레이션
   ========================================================= */

(() => {
  'use strict';

  const wrap = document.getElementById('three-canvas-wrap');
  if (!wrap || typeof THREE === 'undefined') return;

  // ---------- Scene ----------
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070d, 0.05);

  // ---------- Camera ----------
  const camera = new THREE.PerspectiveCamera(
    45,
    wrap.clientWidth / wrap.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 7.5);

  // ---------- Renderer ----------
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  wrap.appendChild(renderer.domElement);
  renderer.domElement.id = 'three-canvas';

  // ---------- Lights (UNIST HSL 테마에 맞춘 미래 지향적 조명) ----------
  const ambient = new THREE.AmbientLight(0x001b54, 1.2);
  scene.add(ambient);

  const pointEmerald = new THREE.PointLight(0x44c1c4, 3.0, 25);
  pointEmerald.position.set(4, 5, 4);
  scene.add(pointEmerald);

  const pointPurple = new THREE.PointLight(0x7c5cff, 2.5, 25);
  pointPurple.position.set(-4, -4, 4);
  scene.add(pointPurple);

  const pointWhite = new THREE.PointLight(0xffffff, 1.0, 15);
  pointWhite.position.set(0, 4, 5);
  scene.add(pointWhite);

  // ---------- Fiber Group ----------
  const fiberGroup = new THREE.Group();
  scene.add(fiberGroup);

  // ---------- 1. Central Carbon Lattice Core (탄소 격자 구조 중심축) ----------
  const coreGeo = new THREE.CylinderGeometry(0.65, 0.65, 7.0, 12, 24, true);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0a1024,
    emissive: 0x44c1c4,
    emissiveIntensity: 0.15,
    metalness: 0.95,
    roughness: 0.1,
    wireframe: true,
    transparent: true,
    opacity: 0.35
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  fiberGroup.add(core);

  // ---------- 2. Helical Carbon Filaments (꼬여 있는 탄소섬유 가닥들) ----------
  const filamentCount = 8;
  const curves = [];
  const pointsPerCurve = 60;
  const helixHeight = 7.0;

  for (let i = 0; i < filamentCount; i++) {
    const curvePoints = [];
    const angleOffset = (i * Math.PI * 2) / filamentCount;

    for (let j = 0; j <= pointsPerCurve; j++) {
      const t = j / pointsPerCurve;
      const y = -helixHeight / 2 + t * helixHeight;
      
      // 나선 꼬임 형태 계산 (가운데가 살짝 부풀었다가 좁아지는 입체감 부여)
      const angle = t * Math.PI * 2.5 + angleOffset;
      const radius = 0.85 + Math.sin(t * Math.PI) * 0.25;
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      curvePoints.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(curvePoints);
    curves.push(curve);

    // 나선 튜브 지연 생성 (에메랄드와 퍼플이 교차하며 빛나는 하이엔드 테마)
    const tubeGeo = new THREE.TubeGeometry(curve, 80, 0.028, 6, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x05070d,
      emissive: i % 2 === 0 ? 0x44c1c4 : 0x7c5cff,
      emissiveIntensity: 1.2,
      metalness: 0.95,
      roughness: 0.1,
      transparent: true,
      opacity: 0.8
    });
    
    const filamentMesh = new THREE.Mesh(tubeGeo, tubeMat);
    fiberGroup.add(filamentMesh);
  }

  // ---------- 3. Glowing Energy Particles (섬유를 타고 흐르는 열 차단 입자 흐름) ----------
  const particleCount = 200;
  const particlesData = [];
  const particleGeo = new THREE.BufferGeometry();
  
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);

  // 초기 파티클 속성 설정
  for (let i = 0; i < particleCount; i++) {
    const curveIndex = Math.floor(Math.random() * filamentCount);
    const u = Math.random(); // 곡선상의 임의 위치 (0 ~ 1)
    const speed = 0.05 + Math.random() * 0.07; // 이동 속도
    
    particlesData.push({ curveIndex, u, speed });

    const pt = curves[curveIndex].getPointAt(u);
    particlePositions[i * 3] = pt.x;
    particlePositions[i * 3 + 1] = pt.y;
    particlePositions[i * 3 + 2] = pt.z;

    // 파티클 색상 (에메랄드-화이트 그라데이션)
    const isWhite = Math.random() > 0.7;
    particleColors[i * 3] = isWhite ? 1.0 : 0.27;     // R
    particleColors[i * 3 + 1] = isWhite ? 1.0 : 0.76; // G
    particleColors[i * 3 + 2] = isWhite ? 1.0 : 0.77; // B
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.07,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particleSystem = new THREE.Points(particleGeo, particleMat);
  fiberGroup.add(particleSystem);

  // ---------- 4. Outer Protecting Shield Rings (외곽 열 차단 배리어 링) ----------
  const ringGeo = new THREE.TorusGeometry(1.6, 0.01, 8, 80);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x44c1c4,
    transparent: true,
    opacity: 0.25
  });
  
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = -1.8;
  fiberGroup.add(ring1);

  const ring2 = new THREE.Mesh(ringGeo, ringMat.clone());
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = 1.8;
  ring2.material.color.setHex(0x7c5cff);
  ring2.material.opacity = 0.2;
  fiberGroup.add(ring2);

  // ---------- Mouse Interaction ----------
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    mouse.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.targetY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  });

  wrap.addEventListener('mouseleave', () => {
    mouse.targetX = 0;
    mouse.targetY = 0;
  });

  // ---------- Window Resize ----------
  const resize = () => {
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', resize);
  const ro = new ResizeObserver(resize);
  ro.observe(wrap);

  // ---------- Animation Loop ----------
  const clock = new THREE.Clock();

  const animate = () => {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const t = clock.getElapsedTime();

    // 1. 탄소섬유 다발의 은은한 회전
    fiberGroup.rotation.y = t * 0.18;
    fiberGroup.rotation.x = Math.sin(t * 0.1) * 0.12;

    // 2. 외곽 실드 배리어 링의 상하 진동 및 개별 회전
    ring1.position.y = -1.8 + Math.sin(t * 0.8) * 0.15;
    ring2.position.y = 1.8 - Math.sin(t * 0.8) * 0.15;
    ring1.rotation.z = t * 0.2;
    ring2.rotation.z = -t * 0.15;

    // 3. 섬유 가닥을 따라 열차단 파티클 흐름 시뮬레이션
    const positionsAttr = particleSystem.geometry.attributes.position;
    for (let i = 0; i < particleCount; i++) {
      const data = particlesData[i];
      
      // u값을 조금씩 전진 (0 ~ 1을 순환하며 아래에서 위로 흐름)
      data.u = (data.u + data.speed * delta) % 1.0;
      
      // 곡선 상의 업데이트된 3D 좌표 구하기
      const pt = curves[data.curveIndex].getPointAt(data.u);
      
      positionsAttr.setXYZ(i, pt.x, pt.y, pt.z);
    }
    positionsAttr.needsUpdate = true;

    // 4. 마우스 이동에 의한 카메라 패럴랙스 (인터랙티브 반응형)
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    camera.position.x = mouse.x * 1.5;
    camera.position.y = mouse.y * 1.0;
    camera.lookAt(0, 0, 0);

    // 5. 포인트 라이트의 몽환적인 원운동
    pointEmerald.position.x = Math.sin(t * 0.4) * 4;
    pointEmerald.position.z = Math.cos(t * 0.4) * 4;
    pointPurple.position.x = -Math.sin(t * 0.5) * 4;
    pointPurple.position.z = -Math.cos(t * 0.5) * 4;

    renderer.render(scene, camera);
  };

  animate();

})();
