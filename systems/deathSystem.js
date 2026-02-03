export function gameOver(){
  const fade = document.getElementById("fade");
  const over = document.getElementById("gameover");

  // 🔴 หยุดเกม
  document.exitPointerLock?.();

  // 1) ค่อย ๆ มืด
  fade.style.opacity = 1;

  setTimeout(()=>{
    // 2) ขึ้น GAME OVER
    over.classList.add("show");

    // 3) รอ 5 วิ
    setTimeout(()=>{
      localStorage.removeItem("ghostgame_save");
      location.reload();
    },5000);

  },1200); // รอให้จอมืดก่อน
}
