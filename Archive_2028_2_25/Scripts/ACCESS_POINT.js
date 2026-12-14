// Music
var audio = new Audio('Audio/audio0.mp3');
audio.loop = true;
audio.play().catch(() => {
  alert("...")

  fadeAudio(audio, 30, 3000, 1)
  audio.volume = 0

  document.addEventListener("click", function() {
        audio.play()
  }, { once: true });
})