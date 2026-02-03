// worlds/room.js
export function loadRoom(scene, colliders, interactables){

  // ✅ ต้องเป็น roomGroup
  const roomGroup = new THREE.Group();
  scene.add(roomGroup);

  const tex = new THREE.TextureLoader();

  const wallTex   = tex.load("/assets/textures/wall_dirty.jpg");
  const floorTex  = tex.load("/assets/textures/floor_dirty.jpg");
  const ceilTex   = tex.load("/assets/textures/ceiling_old.jpg");
  const doorTex   = tex.load("/assets/textures/door_wood.jpg");
  const switchTex = tex.load("/assets/textures/switch.jpg");

  // ===== LIGHT =====
  const ambient = new THREE.AmbientLight(0xffffff, 0.15);
  roomGroup.add(ambient);

  const roomLight = new THREE.PointLight(0xffd8a8, 0.45, 7);
  roomLight.position.set(0,2.6,0);
  roomLight.castShadow = true;
  roomGroup.add(roomLight);

  // ===== FLOOR =====
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(6,0.1,6),
    new THREE.MeshStandardMaterial({ map: floorTex })
  );
  floor.position.set(0,-0.05,0);
  floor.receiveShadow = true;
  roomGroup.add(floor);
  colliders.push(floor);

  // ===== CEILING =====
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(6,0.1,6),
    new THREE.MeshStandardMaterial({ map: ceilTex })
  );
  ceiling.position.set(0,3,0);
  roomGroup.add(ceiling);

  // ===== WALLS =====
  function wall(x,y,z,w,h,d){
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w,h,d),
      new THREE.MeshStandardMaterial({ map: wallTex })
    );
    m.position.set(x,y,z);
    roomGroup.add(m);
    colliders.push(m);
  }

// ===== VIDEO POSTER =====
const video = document.createElement("video");
video.src = "/assets/textures/poster_1.mp4";
video.loop = true;
video.muted = true;
video.playsInline = true;
video.autoplay = true;
video.play();

const videoTex = new THREE.VideoTexture(video);
videoTex.minFilter = THREE.LinearFilter;
videoTex.magFilter = THREE.LinearFilter;
videoTex.encoding = THREE.sRGBEncoding;

const poster = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 1.6, 0.02),
  new THREE.MeshStandardMaterial({
    map: videoTex,
    roughness: 0.9,
    metalness: 0
  })
);

// 👉 หันให้แนบผนังซ้าย
poster.rotation.y = Math.PI / 2;

// 👉 เอียงนิดเดียวพอ (ถ้าต้องการ)
poster.rotation.z = -Math.PI / 32;

// 👉 ตำแหน่งข้างตู้เย็น
poster.position.set(-2.85, 1.6, 0);

roomGroup.add(poster);



  wall(0,1.5,-3, 6,3,0.3);
  wall(-3,1.5,0, 0.3,3,6);
  wall(3,1.5,0, 0.3,3,6);
  wall(-1.8,1.5,3, 2.4,3,0.3);
  wall(1.8,1.5,3, 2.4,3,0.3);

  // ===== DOOR =====
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.2,2.2,0.1),
    new THREE.MeshStandardMaterial({ map: doorTex })
  );
  door.position.set(0,1.1,3);
  door.userData.type = "door";
  roomGroup.add(door);
  interactables.push(door);

  // ===== SWITCH =====
  const lightSwitch = new THREE.Mesh(
    new THREE.BoxGeometry(0.2,0.3,0.05),
    new THREE.MeshStandardMaterial({ map: switchTex })
  );
  lightSwitch.position.set(1.45,1.4,2.85);
  lightSwitch.userData.type = "switch";
  roomGroup.add(lightSwitch);
  interactables.push(lightSwitch);

  // ===== DOOR TOP BLOCK (ปิดช่องบนประตู) =====
const doorTop = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 0.8, 0.3),
  new THREE.MeshStandardMaterial({ map: wallTex })
);
doorTop.position.set(0, 2.6, 3);
roomGroup.add(doorTop);
colliders.push(doorTop);

function loadRoomModels(roomGroup, colliders, interactables){
  const loader = new THREE.GLTFLoader();

  // 🛏️ BED
  loader.load("/assets/models/old_bed.glb", gltf=>{
    const bed = gltf.scene;
    bed.userData.type = "bed";
    placeModelInGroup(bed, roomGroup, -2.5, 0, -2.7, 1, Math.PI/2);
    interactables.push(bed);
    colliders.push(bed);
  });

  // 🗑️ Trash
  loader.load("/assets/models/Trash_Bag.glb", gltf=>{
    placeModelInGroup(gltf.scene, roomGroup, -2, 0, 1.5, 0.01, 0);
    colliders.push(gltf.scene);
  });

  // 🧊 Fridge
  loader.load("/assets/models/fridge.glb", gltf=>{
    placeModelInGroup(gltf.scene, roomGroup, 2.3, 0, -2, 0.15, Math.PI/2);
    colliders.push(gltf.scene);
  });
}

loadRoomModels(roomGroup, colliders, interactables);

  // ✅ ส่งกลับให้ main.js คุมชีวิตมัน
  return {
    roomGroup,
    roomLight
  };
  
  function placeModelInGroup(model, group, x, y, z, scale, rotY){
  model.position.set(x, y, z);
  model.scale.setScalar(scale);
  model.rotation.y = rotY;

  model.traverse(child=>{
    if(child.isMesh){
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  group.add(model);
}

  
}

