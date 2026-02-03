// ================= NPC SYSTEM =================

let sceneRef = null;
let playerRef = null;
let npcModel = null;
let npcAnimations = [];
let nearNPC = null;
let talkingNPC = null;



const npcs = [];

// ================= INIT =================
export function initNPCSystem(scene, player){
  sceneRef = scene;
  playerRef = player;
}

// ================= LOAD MODEL =================
export function loadNPCModel(path){
  return new Promise(resolve=>{
    const loader = new THREE.GLTFLoader();
    loader.load(path, gltf=>{
      npcModel = gltf.scene;
      npcAnimations = gltf.animations;
      resolve();
    });
  });
}

import { startDialogue } from "./dialogueSystem.js";

export function interactWithNPC(){
  if(!nearNPC) return;

  talkingNPC = nearNPC;
talkingNPC.state = "talk";
startDialogue("beg_money");

}




// ================= CREATE NPC =================
function createNPC(x, z){
  if(!sceneRef || !npcModel) return;

  const mesh = npcModel.clone(true);
  mesh.position.set(x, 0, z);
  mesh.scale.setScalar(0.015);

  mesh.traverse(m=>{
    if(m.isMesh){
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });

  // 🎞 Animation
  const mixer = new THREE.AnimationMixer(mesh);
  let walkAction = null;

  if(npcAnimations.length > 0){
    walkAction = mixer.clipAction(npcAnimations[0]);
    walkAction.play();
  }

  sceneRef.add(mesh);

  // 📦 Collider
  const collider = new THREE.Box3().setFromObject(mesh);

  const npc = {
    type: "npc",
    mesh,
    mixer,
    actions: { walk: walkAction },
    collider,

    dir: Math.random() > 0.5 ? 1 : -1,
    speed: 0.6,
    state: "walk",
    walkTime: rand(4,8),
    idleTime: 0,
    talkCooldown: 0,

    ready: true
  };

  npcs.push(npc);
}

// ================= SPAWN =================
export function spawnNPCsOnSidewalk(cityInfo){
  const { cityLength, spacing, sidewalkZs } = cityInfo;

  for(let i=0;i<8;i++){
    const x =
      -((cityLength-1)/2)*spacing +
      Math.random()*cityLength*spacing;

    const z = sidewalkZs[Math.random()>0.5?0:1];
    createNPC(x, z);
  }
}

// ================= UPDATE =================
export function updateNPCs(delta){
  nearNPC = null;

  npcs.forEach(npc=>{
    if(!npc.ready) return;

    // ===== อัปเดต collider =====
    npc.collider.setFromObject(npc.mesh);

    // =================================================
    // 🔥 ตรวจระยะใกล้ (เฉพาะ XZ) — แต่ไม่ใช่ตอนคุย
    // =================================================
    if(npc !== talkingNPC){
      const dx = npc.mesh.position.x - playerRef.position.x;
      const dz = npc.mesh.position.z - playerRef.position.z;
      const dist = Math.sqrt(dx*dx + dz*dz);

      if(dist < 1.6){
        nearNPC = npc;

        // หันหน้าเข้าหาผู้เล่นเฉพาะตอนยังไม่คุย
        npc.mesh.lookAt(
          playerRef.position.x,
          npc.mesh.position.y,
          playerRef.position.z
        );
      }
    }

    // =========================
    // STATE MACHINE
    // =========================

    // 🚶 เดิน
    if(npc.state === "walk"){
      npc.mesh.position.x += npc.dir * npc.speed * delta;
      npc.walkTime -= delta;
      npc.mixer?.update(delta);

      if(npc.walkTime <= 0){
        npc.state = "idle";
        npc.idleTime = rand(2,3);
      }
    }

    // 🧍 ยืนเฉย
    else if(npc.state === "idle"){
      npc.idleTime -= delta;

      if(npc.idleTime <= 0){
        npc.state = "walk";
        npc.walkTime = rand(4,8);
        npc.dir *= -1;

        // หมุนตัวกลับตอนเปลี่ยนทิศ
        npc.mesh.rotation.y += Math.PI;
      }
    }

    // 💬 คุย → หยุดทุกอย่าง
    else if(npc.state === "talk"){
      // ไม่เดิน ไม่เปลี่ยน state
      npc.mixer?.update(delta);
    }
  });
}




// ================= CLEAR =================
export function clearNPCs(){
  npcs.forEach(n=>sceneRef.remove(n.mesh));
  npcs.length = 0;
  nearNPC = null;
}


// ================= GET =================
export function getNPCs(){
  return npcs.filter(n=>n.ready);
}

// ================= UTILS =================
function rand(a,b){ return Math.random()*(b-a)+a; }
function randInt(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

export function hasNearNPC(){
  return nearNPC !== null && talkingNPC === null;

}

export function endNPCTalk(){
  if(!talkingNPC) return;

  const npc = talkingNPC;

  npc.state = "walk";
  npc.walkTime = rand(4,8);
  npc.idleTime = 0;
  npc.dir = Math.random() > 0.5 ? 1 : -1;

  // ปลุก animation เดิน
  npc.actions?.walk?.reset();
  npc.actions?.walk?.play();

  // เลิกจ้องผู้เล่น
  npc.mesh.rotation.y += Math.PI;

  talkingNPC = null;
}



