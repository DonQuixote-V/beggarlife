let skyMesh;
let skyDayTex, skyNightTex;
let sunLight;
let ambientLight;
let hemiLight;
let skyGroup;
let skyScene = null;

export function initSky(scene){
  skyScene = scene;
  skyGroup = new THREE.Group();
  scene.add(skyGroup);


  const texLoader = new THREE.TextureLoader();

skyDayTex = texLoader.load(
  "/assets/textures/sky_day.jpg",
  () => console.log("✅ sky day loaded"),
  undefined,
  err => console.error("❌ sky day load failed", err)
);

skyNightTex = texLoader.load(
  "/assets/textures/sky_night.jpg",
  () => console.log("✅ sky night loaded"),
  undefined,
  err => console.error("❌ sky night load failed", err)
);


  skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1000,32,32),
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      map: skyDayTex
    })
  );

    skyMesh.material.color.set(0xffffff);
  skyGroup.add(skyMesh);

  sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
  sunLight.position.set(50,80,30);
  skyGroup.add(sunLight);

  ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  skyGroup.add(ambientLight);

  hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.9);
  skyGroup.add(hemiLight);
}



export function updateSkyByTime(time){
  if (!sunLight || !ambientLight || !hemiLight || !skyMesh) return;

  let sun = 0;
  let ambient = 0;
  let hemi = 0.9;
  let isNight = false;

  if(time < 5){
    // 🌑 กลางคืนลึก
    sun = 0.02;
    ambient = 0.06;
    hemi = 0.1;
    isNight = true;

  }else if(time < 7){
    // 🌅 เช้ามืด
    const t = (time - 5) / 2;
    sun = 0.02 + t * 0.6;
    ambient = 0.06 + t * 0.45;
    hemi = 0.1 + t * 0.8;
    isNight = true;

  }else if(time < 17){
    // 🌞 กลางวัน
    sun = 0.9;
    ambient = 0.6;
    hemi = 0.9;

  }else if(time < 19){
    // 🌇 เย็น
    const t = (time - 17) / 2;
    sun = 0.9 - t * 0.7;
    ambient = 0.6 - t * 0.45;
    hemi = 0.9 - t * 0.6;

  }else{
    // 🌙 กลางคืน
    sun = 0.03;
    ambient = 0.08;
    hemi = 0.12;
    isNight = true;
  }

  // 🌌 sky
  skyMesh.material.map = isNight ? skyNightTex : skyDayTex;
  skyMesh.material.needsUpdate = true;

  // ☀️ lights
  sunLight.intensity     = sun;
  ambientLight.intensity = ambient;
  hemiLight.intensity    = hemi;

  
}

export function applyRoomLighting(){
  if(!sunLight || !ambientLight || !hemiLight) return;

  sunLight.visible     = false;
  ambientLight.visible = false;
  hemiLight.visible    = false;
}

export function applyWorldLighting(){
  if(!sunLight || !ambientLight || !hemiLight) return;

  sunLight.visible     = true;
  ambientLight.visible = true;
  hemiLight.visible    = true;
}
