// Time Function
const countdownDateMs = Date.UTC(2027, 0, 1, 5, 0, 0, 0) // Midnight, January First, EST
const timeLabel = document.getElementById("Countdown")
const fade = document.getElementById("fade")

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function fadeOut() {
  setTimeout(() => {
  fade.style.backgroundColor = 'rgba(255, 255, 255, 1)';
  }, 50);

  var audio = new Audio('Audio/exit.mp3');
  audio.play()

  await sleep(5000)

  location.href = "" // No Cheating
}

function pad2(num) {
  return String(Math.max(0, num)).padStart(2, "0");
}

function getTime() {
  const diffMs = countdownDateMs - Date.now()
  if (diffMs <= 0) {
    // Transition To Room
    fadeOut()
  }

  const TSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(TSeconds / 86400);
  const hours = Math.floor((TSeconds % 86400) / 3600);
  const minutes = Math.floor((TSeconds % 3600) / 60);
  const seconds = TSeconds % 60

  timeLabel.innerHTML = `${pad2(days)}:${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

getTime()
setInterval(getTime, 1000)

// Music
var audio = new Audio('Audio/ANOTHER HIM.mp3');
audio.loop = true;
audio.play().catch(() => {
  alert("Please enable the ability to autoplay audio! Otherwise you have to click once on every page!")

  fadeAudio(audio, 30, 3000, 1)
  audio.volume = 0

  document.addEventListener("click", function() {
        audio.play()
  }, { once: true });
})
