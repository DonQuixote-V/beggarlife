import { NPC_DIALOGUES } from "./dialogueData.js";
import { setTalking } from "./main.js";
import { endNPCTalk } from "./npcSystem.js";
import { addMoney } from "./main.js";


let currentDialogue = null;
let currentNode = null;

export function startDialogue(dialogueId){
  currentDialogue = NPC_DIALOGUES[dialogueId];
  currentNode = currentDialogue.start;

  document.exitPointerLock();
  setTalking(true);

  showDialogue();
}

function showDialogue(){
  const ui = document.getElementById("dialogue-ui");
  const nameEl = document.getElementById("dialogue-name");
  const textEl = document.getElementById("dialogue-text");
  const choicesEl = document.getElementById("dialogue-choices");

  // ถ้า node นี้มี reward
if(currentNode.reward?.money){
  const [min, max] = currentNode.reward.money;
  const amount = Math.floor(Math.random() * (max - min + 1)) + min;

  // เรียกให้ main เพิ่มเงิน
  addMoney(amount);
}

  ui.style.display = "block";
  nameEl.innerText = currentDialogue.name || "NPC";
  textEl.innerText = currentNode.text;
  choicesEl.innerHTML = "";

  // ✅ มี choices → ให้เลือก
  if(currentNode.choices){
    currentNode.choices.forEach(choice=>{
      const btn = document.createElement("button");
      btn.innerText = choice.text;
      btn.onclick = ()=>selectChoice(choice);
      choicesEl.appendChild(btn);
    });
  }

  // ✅ ไม่มี choices แต่มี next → ไปต่ออัตโนมัติ
  else if(currentNode.next){
    setTimeout(()=>{
      currentNode = currentDialogue[currentNode.next];
      showDialogue();
    }, 1200);
  }

  // ✅ end node → ปิดกล่อง
  else if(currentNode.end){
    setTimeout(endDialogue, 1200);
  }
}




function selectChoice(choice){
  if(choice.next){
    currentNode = currentDialogue[choice.next];
    showDialogue();
  }
}


function endDialogue(){
  const ui = document.getElementById("dialogue-ui");
  ui.style.display = "none";

  currentDialogue = null;
  currentNode = null;

  setTalking(false);      // 🔓 ปลดล็อคขา
  endNPCTalk();           // 🔥 NPC กลับไปเดิน
}

