let playerHouseDoorPos = new THREE.Vector3();
let playerHouseMesh = null;
let streetLights = [];
let playerHouseInteractBox = null;
export const shopFrontPos = new THREE.Vector3();





export function loadCity(scene, colliders){
  streetLights.length = 0;
  const cityGroup = new THREE.Group();
  scene.add(cityGroup);

  /* ================= CONFIG ================= */

  const CITY = {
    length: 18,
    spacing: 10
  };

  const SCALE = {
    buildingA: 1.0,
    buildingB: 0.02,
    Shop: 0.05,
    playerHouse: 7,
    road: 0.02,
    sidewalk: 0.02,
    tree: 2.0,
    streetLight: 2
  };

  const SIDE = {
    left: {
      roadZ: 0,
      sidewalkZ: 12,
      sidewalkY: 0.30,
      buildingZ: 16.5,
      streetLightZ: 8.5,
      treeZ: 9.0
    },
    right: {
      roadZ: 0,
      sidewalkZ: -12.35,
      sidewalkY: 0.30,
      buildingZ: -18.5,
      streetLightZ: -8.5,
      treeZ: -9.0
    },
    colliderY: 0.05
  };

  const BUILDING_ROT = {
  A: 0,               // หันถูกอยู่แล้ว
  B: Math.PI          // 🔥 กลับด้านทั้งโมเดล
};

// 🔥 กำหนดตำแหน่ง + ขนาดซอย
const FIXED_ALLEY = {
  left: {
    start: 5,   // index เริ่มซอย
    size: 0.2     // 🔥 กว้างกี่ช่อง
  },
  right: {
    start: 11,
    size: 0.2
  }
};

/* ================= GROUND STRIP CONFIG ================= */

const GROUND_STRIP = {
  model: "GN",
  y: -0.1,
  scale: 1.5,          // 🔥 ขยายพื้น (เดิม 0.02 เล็กเกิน)

  widthOffset: 2.6,        // ตำแหน่งพื้นพื้นฐาน
  pushFromSidewalk: 1.8    // 🔥 ดันออกจากทางเท้า
};

const PLAYER_HOUSE_INDEX = Math.floor(CITY.length / 2);
const PLAYER_HOUSE_HEIGHT = 3.7; // 🔥 ปรับความสูงบ้านผู้เล่น


const PLAYER_HOUSE_GAP = 12; // 🔥 ระยะดันตึกข้างบ้าน (หน่วยเดียวกับ spacing)
const PLAYER_HOUSE_Z_OFFSET = 10; // 🔥 ดันบ้านผู้เล่นออกจากถนน

const SHOP_X_OFFSET = -15;      // 🔥 ดันร้านไปทางซ้าย
const SHOP_NEIGHBOR_GAP = 10;  // 🔥 ดันตึกข้างร้านออก

const PLAYER_HOUSE_RADIUS = 1;     // กี่ช่องรอบบ้าน (ซ้าย-ขวา)
const PLAYER_HOUSE_PUSH_X = 100;    // ระยะดันตึกออกจากบ้าน

const SHOP_WARP_OFFSET_X = 15;



  /* ================= LOADERS ================= */

  const gltf = new THREE.GLTFLoader();
  const tex  = new THREE.TextureLoader();
  const models = {};

  const toLoad = [
  ["A","/assets/models/Building_A.glb"],
  ["B","/assets/models/Building_B.glb"],
  ["SH","/assets/models/shop.glb"],
  ["P","/assets/models/Building_Player.glb"],
  ["R","/assets/models/Road.glb"],
  ["S","/assets/models/Sidewalk.glb"],
  ["L","/assets/models/Street_Light.glb"],
  ["T","/assets/models/Tree.glb"],
  ["GN","/assets/models/Ground_Normal.glb"],
];


  let loaded = 0;
  toLoad.forEach(([key,path])=>{
    gltf.load(
  path,
  g => {
    models[key] = g.scene;
    loaded++;

    if (loaded === toLoad.length) {
      generateCityLayout();
      buildCity();
    }
  },
  undefined,
  err => {
    console.error("GLTF LOAD FAILED:", path, err);
  }
);

    });

  function isAlleyIndex(i, side){
  const a = FIXED_ALLEY[side];
  return i >= a.start && i < a.start + a.size;
}

const CITY_LAYOUT = {
  left: [],
  right: []
};

function generateCityLayout(){

  for(let i = 0; i < CITY.length; i++){

    // บ้านผู้เล่น
    if(i === PLAYER_HOUSE_INDEX){
  CITY_LAYOUT.left[i] = "PLAYER";
  CITY_LAYOUT.right[i] = "SHOP"; // 🔥 ร้านค้าฝั่งตรงข้าม
  continue;
}



    // ซอย
    if(isAlleyIndex(i, "left")){
      CITY_LAYOUT.left[i] = null;
    } else {
      CITY_LAYOUT.left[i] = Math.random() > 0.5 ? "A" : "B";
    }

    if(isAlleyIndex(i, "right")){
      CITY_LAYOUT.right[i] = null;
    } else {
      CITY_LAYOUT.right[i] = Math.random() > 0.5 ? "A" : "B";
    }
  }
}


  /* ================= BUILD CITY ================= */

function buildCity(){
  buildRoad();
  buildSidewalk("left");
  buildSidewalk("right");

  for(let i = 0; i < CITY.length; i++){

    // ===== base X ของช่องนี้ (ห้ามแก้) =====
    const baseX = -((CITY.length - 1) / 2) * CITY.spacing + i * CITY.spacing;

    // ===== แยก X ซ้าย / ขวา =====
    let xLeft  = baseX;
    let xRight = baseX;

    // ===== ดันตึกรอบบ้านผู้เล่น (ฝั่งซ้ายเท่านั้น) =====
const distFromPlayerHouse = i - PLAYER_HOUSE_INDEX;

if (
  CITY_LAYOUT.left[i] &&                 // มีตึก
  CITY_LAYOUT.left[i] !== "PLAYER" &&    // ไม่ใช่บ้านผู้เล่น
  Math.abs(distFromPlayerHouse) <= PLAYER_HOUSE_RADIUS
) {
  xLeft += Math.sign(distFromPlayerHouse) * PLAYER_HOUSE_PUSH_X;
}


    // ===== ร้านค้าฝั่งตรงข้ามบ้านผู้เล่น (ขยับเฉพาะฝั่งขวา) =====
    if (i === PLAYER_HOUSE_INDEX && CITY_LAYOUT.right[i] === "SHOP") {
      xRight += SHOP_X_OFFSET;
    }

    // ===== ตึกข้างร้าน (ฝั่งขวาเท่านั้น) =====
    if (CITY_LAYOUT.right[i]) {
      if (i === PLAYER_HOUSE_INDEX - 1) {
        xRight -= SHOP_NEIGHBOR_GAP;
      }
      if (i === PLAYER_HOUSE_INDEX + 1) {
        xRight += SHOP_NEIGHBOR_GAP;
      }
    }

    // ================= ฝั่งซ้าย =================
    if (CITY_LAYOUT.left[i] === "PLAYER") {
      placePlayerHouse(xLeft);
    } else if (CITY_LAYOUT.left[i]) {
      placeBuildingFixed(xLeft, "left", CITY_LAYOUT.left[i]);
    }

    placeStreetLight(xLeft, "left");
    placeTree(xLeft, "left");

    // ================= ฝั่งขวา =================
    if (CITY_LAYOUT.right[i]) {
      placeBuildingFixed(xRight, "right", CITY_LAYOUT.right[i]);
    }

    placeStreetLight(xRight, "right");
    placeTree(xRight, "right");
  }

  // ===== พื้นรองตึก =====
  buildGroundStrip("left");
  buildGroundStrip("right");

}





  /* ================= ROAD ================= */

  function buildRoad(){
  const base = models.R.clone();
  base.scale.setScalar(SCALE.road);
  base.rotation.y = Math.PI / 2;

  const box = new THREE.Box3().setFromObject(base);
  const size = new THREE.Vector3();
  box.getSize(size);

  const total = CITY.length * CITY.spacing;
  const count = Math.ceil(total / size.x);

  for(let i=0;i<count;i++){
    const tile = models.R.clone();
    tile.scale.setScalar(SCALE.road);
    tile.rotation.y = Math.PI / 2;
    tile.position.set(
      -total/2 + i*size.x + size.x/2,
      0,
      SIDE.left.roadZ
    );

    // ❌ scene.add(tile);
    cityGroup.add(tile);

    addFlatCollider(tile, size.x, size.z);
  }
}


  /* ================= SIDEWALK ================= */

 function buildSidewalk(side){
  const cfg = SIDE[side];

  const base = models.S.clone();
  base.scale.setScalar(SCALE.sidewalk);
  base.rotation.y = Math.PI / 2;

  const box = new THREE.Box3().setFromObject(base);
  const size = new THREE.Vector3();
  box.getSize(size);

  const total = CITY.length * CITY.spacing;
  const count = Math.ceil(total / size.x);

  for(let i=0;i<count;i++){
    const tile = models.S.clone();
    tile.scale.setScalar(SCALE.sidewalk);
    tile.rotation.y = Math.PI;
    tile.position.set(
      -total/2 + i*size.x + size.x/2,
      cfg.sidewalkY,
      cfg.sidewalkZ
    );

    // ❌ scene.add(tile);
    cityGroup.add(tile);

    addFlatCollider(tile, size.x, size.z, cfg.sidewalkY);
  }
}


  /* ================= OBJECTS ================= */

  function placeBuilding(x, side){
  const cfg = SIDE[side];
  const isB = Math.random() > 0.5;

  const base = isB ? models.B : models.A;
  const scale = isB ? SCALE.buildingB : SCALE.buildingA;
  const type = isB ? "B" : "A";

  const b = base.clone();
  b.scale.setScalar(scale);

  // 🧠 rotation พื้นฐานของแต่ละตึก
  b.rotation.y = BUILDING_ROT[type];

  // 🔁 ฝั่งขวาหมุนเพิ่ม ให้หันเข้าถนน
  if(side === "right"){
    b.rotation.y += Math.PI;
  }

  b.position.set(x, 0, cfg.buildingZ);

  scene.add(b);
  colliders.push(b);
}


function placePlayerHouse(x){
  const h = models.P.clone();
  h.scale.setScalar(SCALE.playerHouse);
  h.position.set(
    x,
    PLAYER_HOUSE_HEIGHT,
    SIDE.left.buildingZ + PLAYER_HOUSE_Z_OFFSET
  );

  h.userData.type = "player_house";
  cityGroup.add(h);
  playerHouseMesh = h;

  // ===== HOUSE WALL COLLIDER (กันเดินทะลุ) =====
const wallCollider = new THREE.Mesh(
  new THREE.BoxGeometry(8, 4, 0.5), // กำแพงด้านหน้า
  new THREE.MeshBasicMaterial({ visible: false })
);

// วางไว้ด้านหน้าบ้าน
wallCollider.position.set(0, -1.5, -1.2);

// ผูกกับบ้าน
h.add(wallCollider);

// ใช้แค่กันชน ไม่ใช่ตัว interact
colliders.push(wallCollider);

}






function placeStreetLight(x, side){
  const cfg = SIDE[side];

  const lamp = models.L.clone();
  lamp.scale.setScalar(SCALE.streetLight);
  lamp.position.set(x, 0, cfg.streetLightZ);

  // ❌ scene.add(lamp);
  cityGroup.add(lamp);

  const light = new THREE.PointLight(0xffe6b5, 0, 12);
  light.position.set(x, 3, cfg.streetLightZ);

  // ❌ scene.add(light);
  cityGroup.add(light);

  streetLights.push(light);
}



function placeTree(x, side){
  if(Math.random() < 0.5) return;
  const cfg = SIDE[side];

  const t = models.T.clone();
  t.scale.setScalar(SCALE.tree);
  t.position.set(x + rand(-1,1), 0, cfg.treeZ);

  // ❌ scene.add(t);
  cityGroup.add(t);
}


  /* ================= COLLIDER ================= */

function addFlatCollider(tile, w, d, y=0){
  const collider = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.1, d),
    new THREE.MeshBasicMaterial({ visible:false })
  );
  collider.position.set(
    tile.position.x,
    0.08,
    tile.position.z
  );

  // ❌ scene.add(collider);
  cityGroup.add(collider);

  colliders.push(collider);
}



/* ================= UTILS ================= */

function rand(min,max){
  return Math.random()*(max-min)+min;
}


function buildGroundStrip(side){
  const cfg = SIDE[side];
  const isLeft = side === "left";

  const base = models.GN.clone();
  base.scale.setScalar(GROUND_STRIP.scale);
  base.rotation.y = Math.PI / 2;

  const box = new THREE.Box3().setFromObject(base);
  const size = new THREE.Vector3();
  box.getSize(size);

  for(let i=0;i<CITY.length;i++){
    const tile = models.GN.clone();
    tile.scale.setScalar(GROUND_STRIP.scale);
    tile.rotation.y = Math.PI / 2;

    const x = -((CITY.length-1)/2)*CITY.spacing + i*CITY.spacing;
    const z = cfg.sidewalkZ + (isLeft ? 1 : -1) * GROUND_STRIP.widthOffset;

    tile.position.set(x, GROUND_STRIP.y, z);

    // ❌ scene.add(tile);
    cityGroup.add(tile);

    addFlatCollider(tile, size.x, size.z, GROUND_STRIP.y);
  }
}


function placeBuildingFixed(x, side, type){
  const cfg = SIDE[side];

  let base, scale;

  if(type === "B"){
    base = models.B;
    scale = SCALE.buildingB;
  }else if(type === "A"){
    base = models.A;
    scale = SCALE.buildingA;
  }else if(type === "SHOP"){
    base = models.SH;
    scale = SCALE.Shop;

    shopFrontPos.set(
    x + SHOP_WARP_OFFSET_X,
    1.6,
    cfg.sidewalkZ
  );
  }else{
    return;
  }

  const b = base.clone();
  b.scale.setScalar(scale);
  b.rotation.y = BUILDING_ROT[type === "SHOP" ? "B" : type];

  if(side === "right"){
    b.rotation.y += Math.PI;
  }

  b.position.set(x, 0, cfg.buildingZ);

  // ❌ scene.add(b);
  cityGroup.add(b);

  colliders.push(b);
}



return {
  cityLength: CITY.length,
  spacing: CITY.spacing,
  sidewalkZs: [
    SIDE.left.sidewalkZ,
    SIDE.right.sidewalkZ
  ],
  cityGroup,
  playerHouseMesh: playerHouseMesh,
};


}
export function updateStreetLights(time){
  const night = (time < 6 || time >= 18);

  streetLights.forEach(l=>{
    l.intensity = night ? 0.9 : 0;
  });
}


