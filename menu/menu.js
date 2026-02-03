const startBtn = document.getElementById("startBtn");
const fade = document.getElementById("fade");

startBtn.onclick = () => {
  // บอกว่าเริ่มเกมแล้ว
  localStorage.setItem("startGame", "1");

  fade.classList.add("active");

  setTimeout(()=>{
    window.location.href = "/index.html"; // ไปหน้าเกม
  }, 1200);
};
