const con = document.getElementById("console")
let keysPressed = []
let initConsole = false
let consoleOpen = false
let dir = "/"
let submitstring = ""

function typeConsole(text, modifier) {
    text = text.replaceAll("\n", "<br>");
    con.innerHTML += text
    con.scrollTop = con.scrollHeight
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const configId = "ecfg_zvkayqnps4ryohgqznrutfhgqjmp";
const readToken = "33626761-d3e3-48d2-aec2-e3f91b2457ee";

async function getConfigValue(key) {
  const url = `https://global-config.vercel.com/${configId}/items`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${readToken}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch config: ${res.status}`);
  }

  const data = await res.json();
  return data[key];
}

let fs = {};

async function loadFS() {
    try {
        let response = optional = await fetch("Data/filesystem.json")

        if (!response.ok) {
            throw new Error("Failed to load responses")
        }

        fs = await response.json()

    } catch {
        console.log("Fail loading responses: ", error)
    }
}


async function ls() {
    if (dir == "/") {
        const keys = Object.keys(fs)
        for (i = 0; i < fs.length; i += 1) {
            if (fs[keys[i]]["type"] == folder) {
                typeConsole("<text class='folder'>" + keys[i] + "</text>\n")
            } else {
                typeConsole(keys[i] + "\n")
            }
        }
    }
}

async function runCMD(command) {
    if (command == "LS") {
        await ls()
        typeConsole("\n" + dir + " $")
    } else {
        console.log("invalid cmd")
        typeConsole("\n" + dir + " $")
    }
}

let consolelooping = false

document.addEventListener("keydown", async function(event) {
    keysPressed[keysPressed.length] = event.code

    // detect key combo
    const isPressed = event.ctrlKey && event.altKey && event.code == "Backquote";

    if (initConsole == true && consoleOpen) {
        // Console
        if (event.code == "Enter") {
            // Run CMD
            const splitConsole = con.innerHTML.split(/<br\s*\/?>/i)
            const lastLine = splitConsole.at(-1) ?? ""; // Grabs the newest line
            const prompt = lastLine.includes("$") ? lastLine.split("$")[1]: lastLine; // Grabs everything past the $ if there is one
            const cmd = prompt.trim().split(/\s+/)[0] || ""; // Clean up

            runCMD(cmd)
        }
    }


    if (isPressed) {
        event.preventDefault()
        if (con.style.opacity == 0) {
            con.style.opacity = 1
            consoleOpen = true
        } else {
            con.style.opacity = 0
            consoleOpen = false
        }

        // Clear Console
        con.innerHTML = null
        

        if (initConsole == false) {
            // Password Prompt
            typeConsole("Please Enter the password:\n", null)
            var password
            getConfigValue("consolepassword").then((value) => {
                password = value
            });

            if (!consolelooping) {
                consolelooping = true
                while (consoleOpen && initConsole == false) {
                    if (keysPressed.indexOf("Enter") != -1) {
                        // Check Password
                        if (password == con.innerHTML.split("<br>")[1]) {
                            initConsole = true
                        } else {
                            con.innerHTML = null
                            typeConsole("Incorrect, Please try again:\n")
                        }
                    }
                    await sleep(50)
                }
                con.innerHTML = "/ $"
                loadFS()
            }
        }
    }

    if (consoleOpen) {
        const isLetterKey = /^Key[A-Z]$/.test(event.code);

        if (isLetterKey) {
            con.innerHTML += event.code.slice(-1) // Returns the last letter in the string, which for the 26 letters is always the letter itself
        } else if (event.code == "Backspace") {
            if (!con.innerHTML.endsWith("<br>") || !con.innerHTML.endsWith("$")) {
                con.innerHTML = con.innerHTML.slice(0, -1) // Cuts the last character off
            }
        }
    }
})
document.addEventListener("keyup", function(event) {
    const index = keysPressed.indexOf(event.code)
    if (index !== -1) {
        keysPressed.splice(index, 1)    
    }
})

// Prevent Keypresses not being heard
window.addEventListener("blur", () => {
  keysPressed = []
});