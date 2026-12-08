// Renderer for Chatbox
const username = document.getElementById("username")
let targetID = window.electronAPI.convoId;
// window.electronAPI.getInfo((inputUser, inputCID) => {
//     username.innerText = inputUser
//     targetID = Number(inputCID)
//     const results = window.electronAPI.getMessages(targetID)
//     updateChatTable(results)
// })
//const testbutton = document.getElementById("testbutton")
// testbutton.onclick = () => {testbutton.innerText = targetID}
//testbutton.innerText=targetID
username.innerText = window.electronAPI.userId
const self_id = window.electronAPI.selfId
async function loadMessages() {
    try {
        const results = await window.electronAPI.getMessages(targetID);

        console.log("Messages received:", results);

        updateChatTable(results);
    } catch (error) {
        console.error("Failed to load messages:", error);
    }
}

loadMessages();


function updateChatTable(get_results) {
    const table = document.getElementById("chatStyle");

    // Clear existing messages
    table.innerHTML = "";

    get_results.forEach(message => {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        // Determine whether the message was sent by the logged-in user
        const isSelf = Number(message.senderID) === Number(self_id);

        cell.className = isSelf ? "selfMsg" : "otherMsg";

        // Determine the sender's display name
        const sender = isSelf ? "Me" : username.innerText;

        cell.textContent = `${sender}: ${message.message_json}`;

        row.appendChild(cell);
        table.appendChild(row);
    });
}

const inputText = document.getElementById('inputBox');

inputText.addEventListener('keydown', async (e) => {
    // Check if Enter was pressed (possibly without the Shift key)
    if (e.key === 'Enter'/* && !e.shiftKey*/) {
        e.preventDefault(); // Prevent inserting a newline
        const content = inputText.innerText

        if (!content || content === "") return;

        try {
            const result = await window.electronAPI.sendMsg(content);
            console.log("Send result:", result);

            inputText.innerText = "";
            loadMessages();
        } catch (error) {
            console.error("Failed to send message:", error);
        }
    }
});

// window.electronAPI.getInfo((value) => {
//     username.innerText = value
// })

// Refresh window every 2 seconds
const messageRefresh = setInterval(loadMessages, 2000);

// Stop checking when the window closes
window.addEventListener('beforeunload', () => {
    clearInterval(messageRefresh);
});
