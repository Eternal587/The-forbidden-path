const fade = document.getElementById("fade")
const questionText = document.getElementById("question")
const questionClass = document.querySelector(".question")
const questionDiv = document.getElementById("questionDiv")
const namesBox = document.getElementById("namesBox")
const soulsBox = document.getElementById("soulsBox")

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

  // Page Not Ready Yet
  location.href = ""
}

async function fadeAudio(audioObject, steps, timeMS, dir) {
  if (dir == 1) {
    // Forward, from 0 to 1
    audioObject.volume = 0;
    audioObject.play();

    let interval = timeMS / steps
    let increment = 1 / steps

    for (let i = 0; i < steps; i ++) {
      await sleep(interval)
      audioObject.volume = Math.min(1, audioObject.volume + increment)
    }

    audioObject.volume = 1
  } else {
    // Forward, from 0 to 1
    audioObject.volume = 1;

    let interval = timeMS / steps
    let increment = 1 / steps

    for (let i = 0; i < steps; i ++) {
      await sleep(interval)
      audioObject.volume = Math.max(0, audioObject.volume - increment)
    }

    audioObject.volume = 0
  }
}

// Music
var audio = new Audio('Audio/THE_HOLY.mp3');
audio.volume = 0
audio.loop = true;
fadeAudio(audio, 30, 10000, 1).catch(() => {
    alert("Please enable the ability to autoplay audio! Otherwise you have to click once on every page!")

    audio.volume = 0
    fadeAudio(audio, 30, 3000, 1)

    document.addEventListener("click", function() {
        fadeAudio(audio, 30, 3000, 1)
    }, { once: true });
})

async function setText(text, speed) {
    // Reset Text 
    questionClass.style.animation = '';
    questionClass.classList.remove('typing');
    questionClass.style.width = '0';

    await sleep(100)

    let questionLength = text.length
    questionText.innerHTML = text
    let duration = (questionLength / speed)
    document.documentElement.style.setProperty('--question-width', questionLength + 'ch');


    questionClass.style.animation = `
        typewriter ${duration}s steps(${questionLength}) 1 normal forwards,
        blink 800ms steps(2) 3 normal
    `;

    questionClass.classList.add('typing')

    await sleep(duration * 1000)
}

async function waitTillKeyPress(targetKey) {
    return new Promise((resolve) => {
        function handleKeydown(event) {
            if (event.key.toLowerCase() === targetKey.toLowerCase()) {
                window.removeEventListener('keydown', handleKeydown)
                resolve(event)
            }
        }
        window.addEventListener('keydown', handleKeydown)
    })
}

// Create Buttons
const namesList = ["DMR", "VibingCat", "Snipe", "Azure", "YoshiBoii", "Redscar", "Eamogo", "FenncalKit", "Cheese", "Hoshi", 
                    "InspiredSource", "Frisk", "Shadic", "Future", "Knuckles", "B4cksl4sh_", "Cos", "Dash Collector", "IdioticBrainiac",
                    "Striker", "Rewrite", "Kel"]
const soulTraits = ["Determination", "Justice", "Kindness", "Patience", "Integrity", "Preseverance", "Bravery"]

namesList.forEach(name => {
    const button = document.createElement("button")
    button.textContent = name
    button.className = "name"
    namesBox.appendChild(button)
})
const names = document.querySelectorAll(".name")

for (let i = 0; i < names.length; i++) {
    names[i].addEventListener("mouseenter", function() {
        if (namesBox.style.opacity == 1) {
            let enterSound = new Audio("Audio/click.wav");
            enterSound.play().catch(e => console.log("Audio play blocked"));    
        }
    });
}


function waitForNameSelection() {
    return new Promise((resolve) => {
        const buttons = document.querySelectorAll(".name");

        buttons.forEach(button => {
            button.addEventListener("click", (event) => {
                let selectedName = event.target.textContent;
                
                namesBox.style.opacity = "0";

                resolve(selectedName);
            }, { once: true }); 
        });
    });
}

function waitForSoulSelection() {
    return new Promise((resolve) => {
        const buttons = document.querySelectorAll(".soul");

        buttons.forEach(button => {
            button.addEventListener("click", (event) => {
                let selectedSoul = event.target.textContent;
                
                soulsBox.style.opacity = "0";

                resolve(selectedSoul);
            }, { once: true }); 
        });
    });
}

let responsesData = {};

async function loadResponses() {
    try {
        let response = optional = await fetch("Data/Responses.json")

        if (!response.ok) {
            throw new Error("Failed to load responses")
        }

        responsesData = await response.json()

    } catch {
        console.log("Fail loading responses: ", error)
    }
}

// Intro
(async function() {
    await setText("Hello There... A Nice Day is it not?", 16);
    await waitTillKeyPress(" ")

    loadResponses()

    await setText("With December over the new year has begun...", 16);
    await waitTillKeyPress(" ")
    await setText("And now we can finally be face to face... no barriers!", 16);
    await waitTillKeyPress(" ")
    await setText("Well... Almost none, after all this is all premade.", 16);
    await waitTillKeyPress(" ")
    await setText("But there are more pressing topics...", 16);
    await waitTillKeyPress(" ")

    // Begining Of Questions
    setTimeout(() => {
        questionDiv.style.top = "5%";
    }, 50);
    setTimeout(() => {
        namesBox.style.opacity = "1";
    }, 50);


    setText("First I must know your name...", 10);

    let playerName = await waitForNameSelection();

    setTimeout(() => {
        questionDiv.style.top = "50%";
    }, 50);
    setTimeout(() => {
        namesBox.style.opacity = "0";
    }, 50);

    if (responsesData.Names[playerName] == null) {
        await setText("Then we shall proceed", 16);
        await waitTillKeyPress(" ")
    } else {
        await setText(responsesData.Names[playerName], 16);
        await waitTillKeyPress(" ")
    }

    await setText("Now in order for our plans to proceed I must know some information.", 16);
    await waitTillKeyPress(" ")

    await setText("Please answer honestly.", 16);
    await waitTillKeyPress(" ")

    setTimeout(() => {
        questionDiv.style.top = "5%";
    }, 50);
    setTimeout(() => {
        namesBox.style.opacity = "1";
    }, 50);

    await setText("What is the content of your soul?", 16);

    let soulTrait = await waitForSoulSelection();

    if (responsesData.Souls[soulTrait][playerName] == null) {
        await setText("Then we shall proceed", 16);
        await waitTillKeyPress(" ")
    } else {
        await setText(responsesData.Souls[soulTrait][playerName], 16);
        await waitTillKeyPress(" ")
    }
    
})();