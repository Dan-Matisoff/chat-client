import { WebContentsView } from 'electron'
import { app, BrowserWindow, ipcMain } from 'electron/main'
import Store from 'electron-Store';

import { fileURLToPath } from 'url';
import path from 'path';

import PromptManager from "electron-prompts"
const prompts = new PromptManager();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createWindow = () => {
  const win = new BrowserWindow({
    width: 400,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs')
    }
  })

  console.log(__dirname)

  win.loadFile('./app/index.html')
  //win.webContents.openDevTools()
}

const createChatWindow = (uid) => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'chatbox-preload.cjs')
    },
    title: 'PESTERING ' + uid,
  })

  win.loadFile('./app/chatbox.html')
  win.webContents.once('did-finish-load', () => {
    win.webContents.send('initialize-window', uid)
  })
  //win.webContents.openDevTools()
}

const welcome_template = {
    windowTitle: "Welcome to Pesterchum!",
    elements: [
        {
            type: "header",
            value: "WELCOME TO PESTERCHUM!"
        },
        {
            type: "text",
            value: "Login to your account or create a new one!"
        }
    ],
    buttons: [
        {
            name: "login",
            classes: ["btn", "btn-primary"],
            value: "Login"
        },
        {
            name: "signup",
            classes: ["btn", "btn-success"],
            value: "Sign Up"
        }
    ]
};


// -------------------------------
// LOGIN PROMPT
// -------------------------------

const login_template = {
    windowTitle: "Pesterchum Login",
    elements: [
        {
            type: "header",
            value: "Welcome Back! Don't commit any crimes without Proper Authorization."
        },
        {
            name: "userID",
            type: "input",
            placeholder: "Enter your User ID",
            classes: ["form-control"],
            value: ""
        },
        {
            name: "username",
            type: "input",
            placeholder: "Enter your Username",
            classes: ["form-control"],
            value: ""
        }
    ],
    buttons: [
        {
            name: "submit",
            classes: ["btn", "btn-primary"],
            value: "Login"
        }
    ]
};


// -------------------------------
// SIGNUP PROMPT
// -------------------------------

const signup_template = {
    windowTitle: "Create a Pesterchum Account",
    elements: [
        {
            type: "header",
            value: "Join the Chumroll!"
        },
        {
            name: "username",
            type: "input",
            placeholder: "Choose a Username",
            classes: ["form-control"],
            value: ""
        },
        {
            name: "textcolor",
            type: "input",
            placeholder: "Enter a hex color (e.g. #000000)",
            classes: ["form-control"],
            value: ""
        }
    ],
    buttons: [
        {
            name: "submit",
            classes: ["btn", "btn-success"],
            value: "Create Account"
        }
    ]
};


// -------------------------------
// PROMPT FLOW
// -------------------------------

async function startAuthentication() {
    try {
        const choice = await prompts.spawn(welcome_template);

        console.log("Welcome prompt result:", choice);

        if (choice === null || choice === undefined) {
            return;
        }

        // Login
        if (choice.button === 'login') {
            const values = await prompts.spawn(login_template);

            console.log("Login result:", values);

            if (!values) return;

            // TODO: Connect to Cloudflare API
            console.log("Attempting Login...");
            console.log("User ID:", values.userID);
            console.log("Username:", values.username);

            return;
        }

        // Sign Up
        else if (choice.button === 'signup') {
            const {values} = await prompts.spawn(signup_template);

            console.log("Signup result:", values);

            if (!values) return;

            const username = values.username;
            const textcolor = values.textcolor;

            // Validate hex color
            if (!/^#?[0-9A-Fa-f]{6}$/.test(textcolor)) {
                textcolor = "#000000";
            }

            // TODO: Connect to Cloudflare API
            console.log("Creating Account...");
            console.log("Username:", username);
            console.log("Text Color:", textcolor);

            return;
        }

    } catch (error) {
        console.error("Authentication error:", error);
    }
}


app.whenReady().then(() => {
  const store = new Store();
  store.set("self_id", 1)
  let self_id = store.get("self_id");
  console.log("self_id is " + self_id)


  ipcMain.handle('ping', () => 'pong')
  ipcMain.on('make-chat-window', (event, inputID) => createChatWindow(inputID))
  ipcMain.on('login', () => {startAuthentication()})
  createWindow()


  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})