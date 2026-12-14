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

function resolvePath(targetPath) {
    const safeCurrent = typeof dir == "string" ? dir : "/";
    const safeTarget = typeof targetPath == "string" && targetPath.trim() ? targetPath.trim() : ".";
    const parts = safeTarget.startsWith("/")
    ? safeTarget.split("/").filter(Boolean)
    : [...dir.split("/").filter(Boolean), ...safeTarget.split("/").filter(Boolean)];    

    const stack = []
    for (const part of parts) {
        if (part == "." || part == "") continue;
        if (part == "..") {
            stack.pop();
        } else {
            stack.push(part)
        }
    }

    return "/" + stack.join("/")
}

function findKey(container, part) {
    if (part in container) return part;
    const lower = part.toLowerCase();
    return Object.keys(container).find((k) => k.toLowerCase() === lower) ?? null;
}

function getNodeAt(root, path) {
    console.log("getNodeAt start:", { path, type: typeof path, hasRoot: Boolean(root) });
    if (typeof path !== "string" || !path) return null;

    const parts = path.split("/").filter(Boolean);
    let node = root;

    for (const part of parts) {
        const container = node === root ? node : node?.contents;
        console.log("step:", { part, containerKeys: container ? Object.keys(container) : null });

        if (!container || typeof container !== "object") return null;

        const matchedKey = findKey(container, part);
        if (!matchedKey) return null;

        node = container[matchedKey];
    }

  return node;
}

async function ls(targetPath) {
    const resolvedPath = resolvePath(dir, targetPath)
    const node = getNodeAt(fs, resolvedPath)
    typeConsole("\n")
    
    if (!node || typeof node !== "object") {
    typeConsole(`ls: cannot access '${targetPath}': No such file or directory`);
    return;
    }

    if (node.type === "unaccessible") {
        typeConsole(`ls: cannot open directory '${targetPath}': Permission denied`);
        return;
    }

    if (node.type === "pswd_vc") {
        typeConsole(`ls: cannot open directory '${targetPath}': Password required`);
        return;
    }

    const container = resolvedPath === "/" ? node : node.contents;

    if (!container || typeof container !== "object") {
        typeConsole(`ls: cannot list '${targetPath}': Not a directory\n`);
        return;
    }

    const entries = Object.keys(container);

    for (const name of entries) {
        const child = container[name];
        if (child && typeof child === "object" && child.type === "folder") {
            typeConsole(`<span class="folder">${name}</span>\n`);
        } else if (child.type === "unaccessible") {
            typeConsole(`<span class="unaccessible">${name}</span>\n`);
        } else if (child.type === "pswd") {
            typeConsole(`<span class="pswd">${name}</span>\n`);
        } else {
            typeConsole(`${name}\n`);
        }
    }
}

async function cd(folder) {
    if (!folder) {
        dir = "/";
        return;
    }

    const nextDir = resolvePath(folder)
    const target = getNodeAt(fs, nextDir)

    if(target) {
        if (target.type == "pswd") {
        let pswdattempt = prompt("Please enter the password")
        if (pswdattempt !== target.pswd) {
            typeConsole("Failed Password Attempt")
            return
        } else {
            dir = nextDir
            return
        }
        } else if (target.type == "unaccessible") {
            typeConsole("\nPermission Denied")
            return
        }
    }

    if (!target || typeof target !== "object" || target.type != "folder") {
        typeConsole("\nDirectory Not Found\n")
        return
    }

    dir = nextDir
}

async function openFile(file) {
    if (!file) {
        typeConsole("Usage: open <filename>\n");
        return;
    }

    const nextDir = resolvePath(file)
    const target =  getNodeAt(fs, nextDir)
    const fileName = nextDir.split("/").filter(Boolean).at(-1) ?? file;

    console.log("openFile debug:", { dir, file, nextDir, target });

    if (!target || typeof target !== "object") {
        typeConsole(`\nFile not found: ${fileName}\n`);
        return;
    }

    if (target.type != "file") {
        typeConsole(`\n${fileName} is not a file.\n`)
        return
    }


    // Detect if it got blocked and open it anyway
    const opened = window.open(target.link, "_blank", "noopener,noreferrer");
    if (!opened) {
        typeConsole(`\nPopup blocked. Link: ${target.link}\n`);
    }

    window.open(target.link)
}

async function runCMD(command) {
    const cmd = command.trim().split(/\s+/)[0] || ""; // get raw command
    if (cmd == "LS") {
        await ls(dir)
        typeConsole("\n" + dir + " $")
    } else if (cmd == "CD") {
        const diri = command.trim().split(/\s+/)[1]
        await cd(diri)
        typeConsole("\n" + dir + " $")
    } else if (cmd == "OPEN") {
        const file = command.trim().split(/\s+/)[1]
        openFile(file)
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

            runCMD(prompt)
        }
    }


    if (isPressed) {
        event.preventDefault()
        if (con.style.opacity == 0) {
            con.style.opacity = 1
            con.style.zIndex = 999
            consoleOpen = true
        } else {
            con.style.opacity = 0
            con.style.zIndex = -1
            consoleOpen = false
            consolelooping = false
        }

        // Clear Console
        if (initConsole == false) {
            // Password Prompt
            con.innerHTML = null
            typeConsole("Please Enter the password:\n", null)
            var password
            getConfigValue("consolepassword").then((value) => {
                password = value
            });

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
        } else {
            con.innerHTML = dir + " $"
        }
    }

    if (consoleOpen) {
        // console.log(event.code)
        const isLetterKey = /^Key[A-Z]$/.test(event.code);
        const isNumber = /^Digit[0-9]$/.test(event.code);

        if (isLetterKey || isNumber) {
            con.innerHTML += event.code.slice(-1) // Returns the last letter in the string, which for the 26 letters is always the letter itself
        } else if (event.code == "Backspace") {
            if (!con.innerHTML.endsWith("<br>") && !con.innerHTML.endsWith("$")) {
                con.innerHTML = con.innerHTML.slice(0, -1) // Cuts the last character off
            }
        } else if (event.code == "Space") {
            event.preventDefault()
            con.innerHTML += " "
        } else if (event.code == "Minus") {
            event.preventDefault()
            con.innerHTML += "_"
        } else if (event.code == "Slash") {
            event.preventDefault()
            con.innerHTML += "/"
        } else if (event.code == "Period") {
            event.preventDefault()
            con.innerHTML += "."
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