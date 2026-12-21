const toggle = document.getElementById('viewToggle');
const host = document.getElementById('view3d');
const flat = document.getElementById('c');
const status = document.getElementById('viewStatus');
const shadows = document.getElementById('treeShadows');
const sunControl = document.getElementById('treeSun');
let scene3D = null, active = false, loading = false;

async function initialize() {
  const THREE = await import('three');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = shadows.checked;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
  camera.position.set(8, 5, 9);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 2.4, 0);
  controls.enableDamping = true;
  controls.minDistance = 3;
  controls.maxDistance = 24;
  const sky = new THREE.HemisphereLight(0xdcecff, 0x55452f, 1.5);
  scene.add(sky);
  const sun = new THREE.DirectionalLight(0xffe6bd, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0003;
  scene.add(sun);
  // Le centre reste plat pour ancrer le tronc, puis le terrain monte en collines.
  const terrain = new THREE.PlaneGeometry(90, 90, 150, 150);
  terrain.rotateX(-Math.PI / 2);
  const terrainPos = terrain.attributes.position;
  const colors = new Float32Array(terrainPos.count * 3);
  const hills = (x, z) => {
    const r = Math.hypot(x, z), t = THREE.MathUtils.smoothstep(r, 4, 17);
    return t * (2.5 + 1.3*Math.sin(x*.29+z*.13) + 1.1*Math.cos(z*.32-x*.11) + .55*Math.sin(x*.62+z*.47));
  };
  for (let i = 0; i < terrainPos.count; i++) {
    terrainPos.setY(i, hills(terrainPos.getX(i), terrainPos.getZ(i)));
  }
  terrain.computeVertexNormals();
  terrain.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const ground = new THREE.Mesh(terrain, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  ground.receiveShadow = true;
  scene.add(ground);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } },
    vertexShader: `varying vec3 dir; void main(){ dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; varying vec3 dir;
      void main(){float h=pow(max(normalize(dir).y,0.),.65); gl_FragColor=vec4(mix(horizon,top,h),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(65, 32, 16), skyMaterial);
  scene.add(skyDome);
  const clouds = new THREE.Group();
  const cloudGeo = new THREE.SphereGeometry(1, 10, 7);
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false });
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI * 2 / 12, x = Math.cos(a)*25, z = Math.sin(a)*25, y = 8 + (i%3)*1.6;
    for (let j = 0; j < 4; j++) {
      const puff = new THREE.Mesh(cloudGeo, cloudMat);
      puff.position.set(x + (j-1.5)*1.1, y + Math.sin(j*1.7)*.4, z);
      puff.scale.set(1.7, .55 + (j%2)*.3, 1.1);
      clouds.add(puff);
    }
  }
  scene.add(clouds);
  const sunDisk = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshBasicMaterial({ color: 0xffe6a8 }));
  scene.add(sunDisk);
  const tree = new THREE.Group();
  scene.add(tree);
  const bark = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95 });
  const foliage = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85 });
  const windTime = { value: 0 }, windStrength = { value: 0 };
  // La même déformation est utilisée pour la surface et pour sa carte d’ombre.
  function addWind(material) {
    material.onBeforeCompile = shader => {
      shader.uniforms.treeTime = windTime;
      shader.uniforms.treeWind = windStrength;
      shader.vertexShader = 'uniform float treeTime; uniform float treeWind;\n' + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 point = (instanceMatrix * vec4(transformed, 1.)).xyz;
          float height = max(point.y, 0.);
          float gust = .7 + .3*sin(treeTime*.75 - point.x*.19);
          float bend = treeWind * pow(height/5., 1.8) * gust;
          vec3 offset = vec3(
            bend*(.78*sin(treeTime*1.35-point.y*.42)+.22*sin(treeTime*2.7+point.z)),
            0.,
            bend*.32*sin(treeTime*1.7-point.y*.6)
          );
          vec3 ax = instanceMatrix[0].xyz, ay = instanceMatrix[1].xyz, az = instanceMatrix[2].xyz;
          transformed += vec3(dot(offset,ax)/max(dot(ax,ax),1e-8),
                              dot(offset,ay)/max(dot(ay,ay),1e-8),
                              dot(offset,az)/max(dot(az,az),1e-8));
        #endif
      `);
    };
  }
  const windDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  [bark, foliage, windDepth].forEach(addWind);
  const branchGeo = new THREE.CylinderGeometry(.7, 1, 1, 7);
  const leafGeo = new THREE.IcosahedronGeometry(1, 1);
  const up = new THREE.Vector3(0, 1, 0), dummy = new THREE.Object3D();
  let growth = 1, growAt = 0, landscape = true;

  function lighting() {
    const a = Number(sunControl.value) * Math.PI / 180;
    sun.position.set(12 * Math.cos(a), 10, 12 * Math.sin(a));
    sunDisk.position.set(30 * Math.cos(a), 15, 30 * Math.sin(a));
    renderer.shadowMap.enabled = shadows.checked;
    sun.castShadow = shadows.checked;
    ground.receiveShadow = shadows.checked;
  }
  function rebuild() {
    const { parameters: p, theme } = window.getTree3DSettings();
    let seed = p.seed || 1;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const branches = [], leaves = [];
    const stack = [{ start: new THREE.Vector3(), dir: up.clone(), len: 1.65, radius: p.radius * .012, depth: 0 }];
    while (stack.length) {
      const b = stack.pop();
      const end = b.start.clone().addScaledVector(b.dir, b.len);
      branches.push({ start: b.start, end, radius: b.radius });
      if (b.depth + 1 >= p.depth || b.len < .045) {
        if (p.leaf !== 'none') for (let k = 0; k < 5; k++) {
          leaves.push({ pos: end.clone().add(new THREE.Vector3((random()-.5)*.24, (random()-.5)*.19, (random()-.5)*.24)), color: theme.leaves[Math.floor(random()*theme.leaves.length)], size: .075 + random()*.06, angle: random()*Math.PI*2 });
        }
        continue;
      }
      const count = random() < p.prob ? 2 : 1;
      const azimuth = random()*Math.PI*2;
      const side = new THREE.Vector3(Math.cos(azimuth), 0, Math.sin(azimuth));
      side.addScaledVector(b.dir, -side.dot(b.dir)).normalize();
      for (let k = 0; k < count; k++) {
        const angle = p.spread * Math.PI / 180 * (.55 + random()*.4) * (count === 1 ? .18 : k ? -1 : 1);
        const dir = b.dir.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle)).normalize();
        stack.push({ start: end, dir, len: b.len*p.len*(.9+random()*.2), radius: b.radius*.7, depth: b.depth+1 });
      }
    }
    for (const child of [...tree.children]) { tree.remove(child); child.dispose?.(); }
    const wood = new THREE.InstancedMesh(branchGeo, bark, branches.length);
    const woodColor = new THREE.Color(theme.trunk);
    branches.forEach((b, i) => {
      const direction = b.end.clone().sub(b.start);
      dummy.position.copy(b.start).addScaledVector(direction, .5);
      dummy.quaternion.setFromUnitVectors(up, direction.clone().normalize());
      dummy.scale.set(b.radius, direction.length(), b.radius);
      dummy.updateMatrix(); wood.setMatrixAt(i, dummy.matrix); wood.setColorAt(i, woodColor);
    });
    wood.castShadow = wood.receiveShadow = true;
    wood.customDepthMaterial = windDepth;
    tree.add(wood);
    if (leaves.length) {
      const crown = new THREE.InstancedMesh(leafGeo, foliage, leaves.length);
      leaves.forEach((l, i) => {
        dummy.position.copy(l.pos);
        dummy.rotation.set(.4, l.angle, .3);
        dummy.scale.set(l.size*(p.leaf === 'oval' ? .55 : 1), l.size*(p.leaf === 'needle' ? 1.8 : .8), l.size);
        dummy.updateMatrix(); crown.setMatrixAt(i, dummy.matrix); crown.setColorAt(i, new THREE.Color(l.color));
      });
      crown.castShadow = crown.receiveShadow = true;
      crown.customDepthMaterial = windDepth;
      tree.add(crown);
    }
    scene.background = new THREE.Color(theme.sky[0]);
    const near = new THREE.Color(theme.near), far = new THREE.Color(theme.far);
    const shade = new THREE.Color();
    if (landscape !== p.scene) {
      landscape = p.scene;
      for (let i = 0; i < terrainPos.count; i++) terrainPos.setY(i, landscape ? hills(terrainPos.getX(i), terrainPos.getZ(i)) : 0);
      terrainPos.needsUpdate = true;
      terrain.computeVertexNormals();
    }
    for (let i = 0; i < terrainPos.count; i++) {
      const x = terrainPos.getX(i), z = terrainPos.getZ(i);
      const variation = .5 + .18*Math.sin(x*.8+z*.4) + .12*Math.cos(z*1.1);
      shade.copy(near).lerp(far, Math.max(0, Math.min(1, variation)));
      terrain.attributes.color.setXYZ(i, shade.r, shade.g, shade.b);
    }
    terrain.attributes.color.needsUpdate = true;
    skyMaterial.uniforms.top.value.set(theme.sky[0]);
    skyMaterial.uniforms.horizon.value.set(theme.sky[1]);
    clouds.visible = sunDisk.visible = p.scene;
    skyDome.visible = p.scene;
    scene.background = new THREE.Color(p.scene ? theme.sky[1] : theme.bg);
    tree.scale.setScalar(1);
    growAt = 0;
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w/h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
  }
  new ResizeObserver(resize).observe(host);
  function animate(now) {
    if (active) {
      const p = window.getTree3DSettings().parameters;
      if (growAt) { growth = Math.min(1, (now-growAt)/4000); tree.scale.setScalar(Math.max(.001, 1-Math.pow(1-growth, 3))); if (growth >= 1) growAt = 0; }
      windTime.value = now * .001;
      windStrength.value = p.wind * .12;
      controls.update(); renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
  }
  lighting(); rebuild(); requestAnimationFrame(animate);
  return { rebuild, resize, lighting, grow: () => { growAt = performance.now(); } };
}

toggle.addEventListener('click', async () => {
  if (loading) return;
  if (!scene3D) {
    loading = true; status.textContent = 'Chargement de la vue 3D…';
    try { scene3D = await initialize(); }
    catch (error) { status.textContent = 'Vue 3D indisponible. Vérifiez WebGL et la connexion.'; loading = false; return; }
    loading = false;
  }
  active = !active; window.tree3DActive = active;
  host.hidden = !active; flat.style.visibility = active ? 'hidden' : 'visible';
  toggle.textContent = active ? 'Vue 2D' : 'Vue 3D';
  status.textContent = active ? 'Glisser pour tourner · molette pour zoomer' : '';
  if (active) { scene3D.resize(); scene3D.rebuild(); }
});
window.addEventListener('treechange', () => scene3D?.rebuild());
window.addEventListener('treegrow', () => scene3D?.grow());
sunControl.addEventListener('input', () => scene3D?.lighting());
shadows.addEventListener('change', () => scene3D?.lighting());
