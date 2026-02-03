console.log("menuScene.js RUNNING ✅");


import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";

const canvas = document.getElementById("characterCanvas");
console.log("CANVAS =", canvas);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  40,
  canvas.clientWidth / canvas.clientHeight,
  0.1,
  100
);
camera.position.set(0, 1.6, 3);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true
});
renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const light = new THREE.DirectionalLight(0xffffff, 0.8);
light.position.set(2, 3, 2);
scene.add(light);

const gltfLoader = new GLTFLoader();

let mixer;
let model;

const clock = new THREE.Clock();

const manager = new THREE.LoadingManager();

manager.setURLModifier(url => {
  if (url.endsWith(".png") || url.endsWith(".jpg")) {
    return "../assets/models/dance/textures/" + url.split("/").pop();
  }
  return url;
});

const fbxLoader = new FBXLoader(manager);

fbxLoader.load("../assets/models/dance/Dance.fbx", fbx => {
  scene.add(fbx);

  fbx.scale.setScalar(0.01);
  fbx.rotation.y = Math.PI;

  mixer = new THREE.AnimationMixer(fbx);
  mixer.clipAction(fbx.animations[0]).play();
});


function animate(){
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  mixer?.update(delta);
  renderer.render(scene, camera);
}
animate();

