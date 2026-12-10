const con = document.getElementById("console")
let keysPressed = []
let initConsole = false

document.addEventListener("keydown", function(event) {
    keysPressed[keysPressed.length] = event.code

    // detect key combo
    const isPressed = event.ctrlKey && event.altKey && event.code == "Backquote";

    if (isPressed) {
        event.preventDefault()
        if (console.style.opacity == 0) {
            console.style.opacity = 0.5
        } else {
            console.style.opacity = 0
        }
    }

    if (initConsole == true) {
        // Text managment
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
  keysPressed.clear();
});

// Console code
const maxConsoleLines = 5

function typeConsole(text, modifier) {
    const safeText = escapeHTML(text).replaceAll("\n", "<br>");
    con.innerHTML += safeText

    if (con.innerHTML.split("<br>").length > maxConsoleLines) {
        con.splice(0, 1)
    }
}

function initalConsoleLoad() {

}