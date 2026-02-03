
// ================= BASIC =================
let scene, camera, renderer;
let player;
let yaw = 0, pitch = 0;
let move = { w:0, a:0, s:0, d:0 };

// ================= GAME STATS =================
let day = 1;
let time = 8;
let money = 0;
const playerState = {
  hunger: 100,
  thirst: 100,
  energy: 100,
  stamina: 100
};

let playerHouseMesh = null;
let roomGroup = null;
let cityGroup = null;
let hour = 8;
let minute = 0;
let playerHouseDoorPos = null;
let isShopOpen = false;
let canMove = true;

let inventory = []; 
let isInventoryOpen = false;

let isTalking = false;
let isRunning = false;


export function setTalking(state){
  isTalking = state;
}

export function addMoney(amount){
  money += amount;
  showMoneyPopup(amount);
}


export function getTalking(){
  return isTalking;
}


// ================= NEED CONFIG =================
const NEED_DECAY = {
  hunger: 0.3,   // อาหาร ลดช้า
  thirst: 0.8,   // น้ำ ลดเร็ว
  energy: 0.2,   // แรง ลดช้ามาก
  staminaRegen: 1.2, // ฟื้น stamina
  staminaRun: 7.5    // ลด stamina ตอนวิ่ง
};



import {
  initNPCSystem,
  loadNPCModel,
  spawnNPCsOnSidewalk,
  updateNPCs,
  clearNPCs,
  getNPCs,
  interactWithNPC,
  hasNearNPC   // 👈 เตรียมไว้ใช้กด E
} from "/systems/npcSystem.js";

async function startGame(){
  init();                 // สร้าง scene / camera / renderer
  animate();              // เริ่ม render loop
  setInterval(updateTime, 1000);

  await loadNPCModel("/assets/models/npc.glb");
}


import { loadRoom } from "/worlds/room.js";


import { initSky,
   updateSkyByTime,
  applyRoomLighting,
  applyWorldLighting 
} from "/systems/skySystem.js";

import { loadCity, updateStreetLights, shopFrontPos } from "/worlds/city.js";
import { updateNeeds } from "/systems/needSystem.js";
import { gameOver } from "/systems/deathSystem.js";

// ================= STATE =================
let currentWorld = "room";
let isSleeping = false;
let interactables = [];
const cityInteractPoints = [];
let currentWorldGroup = null;



// ================= WORLD =================
let colliders = [];
let nearTarget = null;
let canInteract = false;

// ================= LIGHT =================
let roomLight;
let lightOn = true;
let flickerTimer = 0;
let flickerCooldown = 0;
let flickerState = false;

// ================= TIME =================
let lastTime = performance.now();

const started = localStorage.getItem("startGame");

if(!started){
  window.location.href = "/menu/menu.html";
}else{
  localStorage.removeItem("startGame");
  startGame();   // ✅ เริ่มเกมที่เดียว
}


function init(){
  scene = new THREE.Scene();
  initSky(scene);

  camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, 0.1, 2000);
  renderer = new THREE.WebGLRenderer({ antialias:true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  document.body.appendChild(renderer.domElement);

  player = new THREE.Object3D();
  player.position.set(0, 1.6, 0);
  player.add(camera);
  scene.add(player);

  initNPCSystem(scene, player);

  // 🏠 โหลดห้องจากไฟล์แยก
  const roomData = loadRoom(scene, colliders, interactables);
roomLight = roomData.roomLight;
currentWorldGroup = roomData.roomGroup;

  loadGame();

  document.body.onclick = () => {
  if(
    !getTalking() &&
    !isShopOpen &&
    !isInventoryOpen
  ){
    document.body.requestPointerLock();
  }
};



  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  window.addEventListener("resize", onResize);
}


function placeModel(model, x,y,z, scale, rotY=0){
  model.position.set(x,y,z);
  model.scale.setScalar(scale);
  model.rotation.y = rotY;

  model.traverse(child=>{
    if(child.isMesh){
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  scene.add(model);

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  addColliderBox(center.x, center.y, center.z, size.x, size.y, size.z);
}

// ================= COLLIDERS =================
function addColliderBox(x,y,z,w,h,d){
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    new THREE.MeshBasicMaterial({ visible:false })
  );
  box.position.set(x,y,z);
  scene.add(box);
  colliders.push(box);
  return box;
}

// ================= INPUT =================
function onMouseMove(e){
  if(document.pointerLockElement!==document.body) return;
  yaw -= e.movementX*0.002;
  pitch -= e.movementY*0.002;
  pitch = Math.max(-1.5,Math.min(1.5,pitch));
  player.rotation.y = yaw;
  camera.rotation.x = pitch;
}

function onKeyDown(e){
  if(e.code==="KeyW") move.w=1;
  if(e.code==="KeyS") move.s=1;
  if(e.code==="KeyA") move.a=1;
  if(e.code==="KeyD") move.d=1;
  if(e.code==="ShiftLeft") isRunning = true;
  if(e.code==="KeyE" && canInteract) interact();
  if(e.code === "KeyG" && currentWorld === "city"){
    enterHouseFromCity();
  }
  if(e.code === "KeyB"){
  toggleInventory();

}


  // 🛒 เปิดร้าน (เฉพาะในเมือง)
  if(e.code === "KeyQ" && currentWorld === "city"){
    openShop();
  }
}
function onKeyUp(e){
  if(e.code==="KeyW") move.w=0;
  if(e.code==="KeyS") move.s=0;
  if(e.code==="KeyA") move.a=0;
  if(e.code==="KeyD") move.d=0;
  if(e.code==="ShiftLeft") isRunning = false;
}

// ================= INTERACTION =================
function interact(){
  if(!nearTarget) return;

  // ===== ห้อง =====
  if(currentWorld === "room"){
    if(nearTarget.userData?.type === "bed") trySleep();
    if(nearTarget.userData?.type === "switch") toggleLight();
    if(nearTarget.userData?.type === "door") enterCity();
  }

  // ===== เมือง =====
  if(currentWorld === "city"){
  if(nearTarget === "npc"){
    interactWithNPC();
    return;
  }
}






  
}




// ================= SLEEP =================
function isNight(){
  return (hour >= 20 || hour < 6);
}

function trySleep(){
  if(!isNight()){
    showMessage("ยังไม่ง่วงพอ ต้องหลัง 20:00");
    return;
  }
  sleepAtBed();
}

function sleepAtBed(){
  if(isSleeping) return;
  isSleeping = true;

  const fade = document.getElementById("fade");
  fade.style.opacity = 1;

  setTimeout(()=>{
    day += 1;
    hour = 8;
    minute = 0;

    playerState.energy = 100;
    playerState.hunger = 100;
    playerState.thirst = 100;
    playerState.stamina = 100;

    saveGame();

    fade.style.opacity = 0;
    isSleeping = false;
  },1200);
}


setInterval(()=>{
  updateNeeds({
    player: playerState,
    NEED_DECAY,
    isRunning,

    onRed: showRedScreen,
    onDeath: gameOver,
    onFaint: ()=>faint({
      player: playerState,
      hour,
      isSleeping,
      warpHome: enterHouseFromCity
    })
  });
},2000);


function showRedScreen(on){
  const v = document.getElementById("vignette");
  if(!v) return;
  v.style.opacity = on ? 0.6 : 0;
}


// ================= SAVE =================
function saveGame(){
  const data = {
    day,
    time,
    money, // 💰 เซฟเงิน

    hunger:  playerState.hunger,
    thirst:  playerState.thirst,
    energy:  playerState.energy,
    stamina: playerState.stamina,

    position: {
      x: player.position.x,
      y: player.position.y,
      z: player.position.z
    }
  };

  localStorage.setItem("ghostgame_save", JSON.stringify(data));
}


function loadGame(){
  const raw = localStorage.getItem("ghostgame_save");
  if(!raw) return;

  let d;
  try{
    d = JSON.parse(raw);
  }catch(e){
    console.error("save corrupted");
    return;
  }

  day  = d.day  ?? 1;
  time = d.time ?? 8;

  playerState.hunger  = Number.isFinite(d.hunger)  ? d.hunger  : 100;
  playerState.thirst  = Number.isFinite(d.thirst)  ? d.thirst  : 100;
  playerState.energy  = Number.isFinite(d.energy)  ? d.energy  : 100;
  playerState.stamina = Number.isFinite(d.stamina) ? d.stamina : 100;

  // 💰 เงิน (เพิ่มให้ตามที่ขอ)
  money = Number.isFinite(d.money) ? d.money : 0;

  if(d.position){
    player.position.set(d.position.x, d.position.y, d.position.z);
  }
}


// ================= LIGHT =================
function toggleLight(){
  lightOn = !lightOn;

  if(lightOn){
    roomLight.visible = true;
    roomLight.intensity = 0.45;
    flickerState = false;
    flickerCooldown = 1;
  }else{
    roomLight.visible = false;
  }
}

function updateFlicker(delta){
  if(!roomLight || !lightOn || !roomLight.visible) return;


  const night = isNight();
  const chance = night ? 0.02 : 0.006;

  if(!flickerState && flickerCooldown <= 0 && Math.random() < chance){
    flickerState = true;
    flickerTimer = Math.random() * 0.25 + 0.1;
  }

  if(flickerState){
    flickerTimer -= delta;
    roomLight.intensity = Math.random() * 0.25;

    if(flickerTimer <= 0){
      flickerState = false;
      roomLight.intensity = 0.45;
      flickerCooldown = Math.random() * 3 + 2;
    }
  }else{
    flickerCooldown -= delta;
  }
}

// ================= CITY =================
function enterCity(){
  const fade = document.getElementById("fade");
  fade.style.opacity = 1;

  setTimeout(()=>{

    clearWorld();
    clearNPCs();

    const cityInfo = loadCity(scene, colliders);

currentWorldGroup = cityInfo.cityGroup;
playerHouseMesh = cityInfo.playerHouseMesh;


    spawnNPCsOnSidewalk(cityInfo);

    player.position.set(0, 1.6, 10); // จุดเกิดในเมือง (ปรับได้)
// หันออกถนน
yaw = Math.PI;
pitch = 0;
player.rotation.y = yaw;

    currentWorld = "city";

    fade.style.opacity = 0;
  },800);
}









// ================= MOVEMENT =================
let playerBox = new THREE.Box3();
let tempBox = new THREE.Box3();

function tryMove(vec){
  const next = player.position.clone().add(vec);

  if(checkNPCCollision(next)) return;

  playerBox.setFromCenterAndSize(
    next.clone().add(new THREE.Vector3(0,-0.6,0)),
    new THREE.Vector3(0.6,1.6,0.6)
  );

  for(let c of colliders){
    tempBox.setFromObject(c);
    if(playerBox.intersectsBox(tempBox)) return;
  }
  player.position.copy(next);
}

function checkNPCCollision(nextPos){
  const playerBox = new THREE.Box3().setFromCenterAndSize(
    nextPos.clone().add(new THREE.Vector3(0,-0.6,0)),
    new THREE.Vector3(0.6,1.6,0.6)
  );

  for(const npc of getNPCs()){
    if(!npc.collider) continue;

    if(playerBox.intersectsBox(npc.collider)){
      // 🔥 ดันผู้เล่นออกนิดเดียว แทนการหยุด
      const pushDir = nextPos.clone()
        .sub(npc.mesh.position)
        .setY(0)
        .normalize()
        .multiplyScalar(0.05);

      player.position.add(pushDir);
      return false; // อนุญาตให้ขยับต่อ
    }
  }
  return false;
}



// ================= LOOP =================
function animate(){
  requestAnimationFrame(animate);

  const now = performance.now();
  const delta = (now - lastTime) / 1000;
  lastTime = now;

  updateFlicker(delta);

if(!getTalking() && canMove){
  let dir = new THREE.Vector3(move.d-move.a,0,move.s-move.w);

  if(dir.length() > 0){

    // ===== ความเร็ว =====
    let speed = 0.05; // เดินปกติ

    if(isRunning && playerState.stamina > 0){
  speed = 0.08;
}


    dir.normalize().applyAxisAngle(
      new THREE.Vector3(0,1,0),
      yaw
    );

    tryMove(new THREE.Vector3(dir.x * speed, 0, 0));
    tryMove(new THREE.Vector3(0, 0, dir.z * speed));
  }
}



canInteract = false;
nearTarget = null;

// ===== ห้อง =====
if(currentWorld === "room"){
  applyRoomLighting();
  interactables.forEach(o=>{
    const dx = player.position.x - o.position.x;
    const dz = player.position.z - o.position.z;
    const dist = Math.sqrt(dx*dx + dz*dz);

    let r = 2.0;
    if(o.userData.type === "switch") r = 1.2;
    if(o.userData.type === "bed")    r = 2.5; // เตียงควรกว้างหน่อย

    if(dist < r){
      canInteract = true;
      nearTarget = o;
    }
  });
}

// ===== เมือง =====
if (currentWorld === "city") {
  applyWorldLighting();
  updateNPCs(delta);

  if (!canInteract && hasNearNPC()) {
    canInteract = true;
    nearTarget = "npc";
  }
}







document.getElementById("hint").style.display =
  canInteract ? "block" : "none";



  renderer.render(scene, camera);

  updateHUD();
  updateSkyByTime(hour + minute / 60);
  updateStreetLights(hour + minute / 60);


}

// ================= UTILS =================
function updateTime(){
  minute += 1;

  if(minute >= 60){
    minute = 0;
    hour += 1;
  }

  if(hour >= 24){
    hour = 0;
    day += 1;
  }
}


function showMessage(txt){
  console.log(txt);
}

function onResize(){
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
}

function clearWorld(){
  colliders.length = 0;
  interactables.length = 0;

  if(currentWorldGroup){
    scene.remove(currentWorldGroup);
    currentWorldGroup = null;
  }
}


function enterHouseFromCity(){
  const fade = document.getElementById("fade");
  fade.style.opacity = 1;

  setTimeout(()=>{

    clearWorld();
    clearNPCs();

    const roomData = loadRoom(scene, colliders, interactables);

    roomLight = roomData.roomLight;
    currentWorldGroup = roomData.roomGroup; // ✅ สำคัญ

    player.position.set(0,1.6,0);
    yaw = 0;
    pitch = 0;

    currentWorld = "room";
    fade.style.opacity = 0;
  },800);
}



function updateHUD(){
  document.getElementById("day").innerText = day;
  document.getElementById("time").innerText =
    String(hour).padStart(2,"0") + ":" +
    String(minute).padStart(2,"0");

  document.getElementById("money").innerText = Math.floor(money);

  document.getElementById("hunger").innerText  = Math.floor(playerState.hunger);
  document.getElementById("thirst").innerText  = Math.floor(playerState.thirst);
  document.getElementById("energy").innerText  = Math.floor(playerState.energy);
  document.getElementById("stamina").innerText = Math.floor(playerState.stamina);

  document.getElementById("hunger-bar").style.width  = playerState.hunger + "%";
  document.getElementById("thirst-bar").style.width  = playerState.thirst + "%";
  document.getElementById("energy-bar").style.width  = playerState.energy + "%";
  document.getElementById("stamina-bar").style.width = playerState.stamina + "%";
}



function showMoneyPopup(amount){
  const container = document.getElementById("money-popup-container");
  if(!container) return;

  const el = document.createElement("div");
  el.className = "money-popup";
  el.innerText = `+${amount}`;

  container.appendChild(el);

  setTimeout(()=>{
    el.remove();
  }, 1200);
}


function openShop(){
  updateShopButtons();

  if(!shopFrontPos){
    console.warn("shopFrontPos not ready");
    return;
  }

  if(shopFrontPos.x === undefined){
    console.warn("shopFrontPos not set yet");
    return;
  }
  // วาร์ปไปหน้าร้าน
  player.position.copy(shopFrontPos);
  yaw = Math.PI;
  pitch = 0;

  // เปิด UI
  document.getElementById("shopUI").classList.remove("hidden");
  const canvas = document.getElementById("gameCanvas");
canvas.classList.add("blur");

  // 🔒 ล็อกเกม
  isShopOpen = true;
  disablePlayerControl();
  unlockMouse();
}

function closeShop(){
  document.getElementById("shopUI").classList.add("hidden");
  const canvas = document.getElementById("gameCanvas");
canvas.classList.remove("blur");

  isShopOpen = false;
  enablePlayerControl();
  lockMouse();
}


function buyItem(itemId, price){

  if(money < price){
    showShopError("เงินไม่พอ!");
    return;
  }

  money -= price;

  let itemData = null;

  if(itemId === "bread"){
    itemData = {
      id: "bread",
      name: "ขนมปัง",
      type: "food",
      value: 10,
      icon: "/assets/icons/bread.png"
    };
  }

  if(itemId === "water"){
    itemData = {
      id: "water",
      name: "น้ำ",
      type: "water",
      value: 10,
      icon: "/assets/icons/water.png"
    };
  }

  inventory.push(itemData);
  updateInventoryUI();
  updateHUD();
}


window.closeShop = closeShop;
window.buyItem = buyItem;

function disablePlayerControl(){
  canMove = false;
  move.w = move.a = move.s = move.d = 0;
}

function enablePlayerControl(){
  canMove = true;
}

function lockMouse(){
  if(document.pointerLockElement !== document.body){
    document.body.requestPointerLock();
  }
}

function unlockMouse(){
  if(document.pointerLockElement){
    document.exitPointerLock();
  }
}


function toggleInventory(){
  const ui = document.getElementById("inventoryUI");
  if(!ui) return;

  isInventoryOpen = !isInventoryOpen;

  ui.classList.toggle("hidden", !isInventoryOpen);

  if(isInventoryOpen){
    disablePlayerControl();
    unlockMouse();
    updateInventoryUI();
  }else{
    enablePlayerControl();
    lockMouse();
  }
}

function closeInventory(){
  isInventoryOpen = false;
  document.getElementById("inventoryUI").classList.add("hidden");
  enablePlayerControl();
  lockMouse();
}

function updateInventoryUI(){
  const list = document.getElementById("inventoryList");
  list.innerHTML = "";

  inventory.forEach((item, index)=>{
    const div = document.createElement("div");
    div.className = "inv-item";

    div.innerHTML = `
      <img src="${item.icon}">
      <div class="name">${item.name}</div>
      <button onclick="eatItem(${index})">ใช้</button>
    `;

    list.appendChild(div);
  });
}

function eatItem(index){
  const item = inventory[index];
  if(!item) return;

  if(item.type === "food"){
    playerState.hunger = Math.min(100, playerState.hunger + item.value);
  }

  if(item.type === "water"){
    playerState.thirst = Math.min(100, playerState.thirst + item.value);
  }

  inventory.splice(index,1); // ลบออกจากกระเป๋า
  updateInventoryUI();
  updateHUD();
}


window.eatItem = eatItem;
window.buyItem = buyItem;
window.closeInventory = closeInventory;

function showShopError(text){
  const toast = document.getElementById("shop-toast");
  toast.innerText = text;
  toast.classList.add("show");

  setTimeout(()=>{
    toast.classList.remove("show");
  }, 900);
}

function updateShopButtons(){
  document.querySelectorAll(".shop-item button").forEach(btn=>{
    const price = parseInt(btn.innerText);
    if(money < price){
      btn.classList.add("disabled");
    }else{
      btn.classList.remove("disabled");
    }
  });
}

window.tryBuy = function(btn, itemId, price){
  if(money < price){
    btn.classList.add("shake");
    showShopError("เงินไม่พอ!");
    setTimeout(()=>btn.classList.remove("shake"),250);
    return;
  }
  buyItem(itemId, price);
};

window.killByThirst = function(){
  playerState.thirst = 0;
  console.log("THIRST SET TO 0");
};

window.Time = function(){
  hour = 20;
  console.log("THIRST SET TO 0");
};