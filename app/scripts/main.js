import { WebContentsView } from 'electron'
import { app, BrowserWindow, ipcMain } from 'electron/main'
import Store from 'electron-Store';

import { fileURLToPath } from 'url';
import path from 'path';

import PromptManager from "electron-prompts"
const prompts = new PromptManager();
let convo_list = "";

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

const createChatWindow = (user, cid) => {
    const st = new Store();
    const self_id = st.get("self_id")
    const win = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'chatbox-preload.cjs'),
            additionalArguments: [
                `--user-id=${user}`,
                `--convo-id=${cid}`,
                `--self-id=${self_id}`
            ]
        },
        title: 'PESTERING ' + user,
    })

    win.loadFile('./app/chatbox.html')
    // win.webContents.once('did-finish-load', () => {
    //     win.webContents.send('initialize-window', user, cid)
    // })
    //win.webContents.openDevTools()
}

const send_Message = async (convoID, senderID, msg) => {
    const send_message_results = await fetch("https://pesterchum-worker.matisofffamdm.workers.dev/api/msg/add", {
        method: "POST",
        body: JSON.stringify({ convoID: convoID, senderID: senderID, message_text: msg }),
        headers: {
            "Content-Type": "application/json"
        },
    })
}

const get_Messages = async (targetID) => {
    const get_message_results = await fetch("https://pesterchum-worker.matisofffamdm.workers.dev/api/msg/get", {
        method: "POST",
        body: JSON.stringify({ convoID: targetID }),
        headers: {
            "Content-Type": "application/json"
        },
    })
    const results = await get_message_results.json()
    console.log("Get Message Results: ", results)
    return results;
}

const get_Convos = async () => {
    const store = new Store();
    const get_convo_results = await fetch("https://pesterchum-worker.matisofffamdm.workers.dev/api/convo/get", {
        method: "POST",
        body: JSON.stringify({ uid: store.get("self_id") }),
        headers: {
            "Content-Type": "application/json"
        },
    })
    const results = await get_convo_results.json()
    convo_list = results
    return results;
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
            name: "uid",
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

async function startAuthentication(st) {
    try {
        const choice = await prompts.spawn(welcome_template);

        // console.log("Welcome prompt result:", choice);

        if (choice === null || choice === undefined) {
            return -1;
        }

        // Login
        if (choice.button === 'login') {
            const { values } = await prompts.spawn(login_template);

            // console.log("Login result:", values);

            if (!values) return -1;

            // TODO: Connect to Cloudflare API
            // console.log("Attempting Login...");

            const login_results = await fetch("https://pesterchum-worker.matisofffamdm.workers.dev/api/users/get",
                {
                    method: "GET",
                }
            );
            const body = await login_results.json();
            //console.log("Fetch Results: ", body);

            // console.log("User ID:", values.uid);
            // console.log("Username:", values.username);

            const in_database = body.some((element) => element.uid === Number(values.uid) && element.username === values.username)

            if (in_database) {
                st.set("self_id", values.uid);
                return values;
            } else {
                return -1;
            }
        }

        // Sign Up
        else if (choice.button === 'signup') {
            const { values } = await prompts.spawn(signup_template);

            // console.log("Signup result:", values);

            if (!values) return -1;

            const username = values.username;
            const textcolor = values.textcolor;

            // Validate hex color
            if (!/^#?[0-9A-Fa-f]{6}$/.test(textcolor)) {
                textcolor = "#000000";
            }

            // TODO: Connect to Cloudflare API
            // console.log("Creating Account...");

            const account_creation = await fetch("https://pesterchum-worker.matisofffamdm.workers.dev/api/users/new",
                {
                    method: "POST",
                    body: JSON.stringify({ username: username, textcolor: textcolor }),
                    headers: {
                        "Content-Type": "application/json"
                    },
                }
            );

            if (account_creation.statusText === 'OK') {
                const account_creation_json = await account_creation.json();

                // console.log("Username:", username);
                // console.log("Text Color:", textcolor);
                // console.log(account_creation_json)
                // console.log(JSON.stringify({ "username": username, "textcolor": textcolor }))

                st.set("self_id", account_creation_json.uid);

                return account_creation_json;
            } return -1
        }

    } catch (error) {
        console.error("Authentication error:", error);
    }
}


// New Convo Template
const convo_template = {
    windowTitle: "Start a new Conversation!",
    elements: [
        {
            type: "header",
            value: "Enter a New, Legendary Conversation!"
        },
        {
            name: "uid",
            type: "input",
            placeholder: "Enter the User ID of the Chum you wish to Conversation!",
            classes: ["form-control"],
            value: ""
        },
    ],
    buttons: [
        {
            name: "submit",
            classes: ["btn", "btn-success"],
            value: "Start Conversation!"
        }
    ]
};

async function startConversation() {
    const st = new Store()
    const self_id = st.get("self_id")
    try {
        const result = await prompts.spawn(convo_template);
        //console.log(result.values.uid)
        const convo_creation = await fetch("https://pesterchum-worker.matisofffamdm.workers.dev/api/convo/add",
            {
                method: "POST",
                body: JSON.stringify({ InputUID: self_id, TargetUID: result.values.uid }),
                headers: {
                    "Content-Type": "application/json"
                },
            }
        );
    } catch (error) {
        console.error("Conversation error:", error)
    }
}

app.whenReady().then(() => {
    const store = new Store();
    //store.set("self_id", 1)
    let self_id = store.get("self_id");
    // console.log("self_id is " + self_id)


    ipcMain.handle('ping', () => 'pong')
    ipcMain.on('make-chat-window', (event, inputUser, inputID) => createChatWindow(inputUser, inputID))
    ipcMain.handle('login', () => startAuthentication(new Store()))
    ipcMain.handle('get-convos', () => get_Convos())
    ipcMain.handle('add-convo', () => startConversation())
    ipcMain.handle('get-messages', (event, targetID) => get_Messages(targetID))
    ipcMain.handle('send-message', (event, convoID, senderID, msg) => send_Message(convoID, senderID, msg))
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