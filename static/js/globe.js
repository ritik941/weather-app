let scene, camera, renderer, globe;

function initGlobe() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(
    40,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 15);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight * 0.8);
  renderer.setClearColor(0x0d0d1a);
  document.getElementById("globe-container").appendChild(renderer.domElement);

  // 🌍 Earth
  const texture = new THREE.TextureLoader().load(
    "https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg"
  );
  const geometry = new THREE.SphereGeometry(5, 64, 64);
  const material = new THREE.MeshBasicMaterial({ map: texture });
  globe = new THREE.Mesh(geometry, material);
  scene.add(globe);

  animate();
}

function animate() {
  requestAnimationFrame(animate);
  globe.rotation.y += 0.002;
  renderer.render(scene, camera);
}

// 📍 Convert lat/lon to 3D vector
function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

// 🎯 Rotate + Zoom to City
function rotateAndZoomToCity(lat, lon, onComplete) {
  const target = latLonToVector3(lat, lon, 5);
  const globeRotation = new THREE.Vector3();

  // Convert lat/lon to approximate rotation angles
  const targetY = (lon / 180) * Math.PI; // left-right
  const targetX = (lat / 90) * Math.PI * 0.5; // up-down

  // Stop slow rotation during animation
  gsap.to(globe.rotation, {
    x: targetX,
    y: targetY,
    duration: 2.5,
    ease: "power2.inOut"
  });

  // Camera zoom-in effect
  gsap.to(camera.position, {
    z: 8,
    duration: 2.5,
    ease: "power2.inOut",
    onComplete: onComplete
  });
}

initGlobe();
