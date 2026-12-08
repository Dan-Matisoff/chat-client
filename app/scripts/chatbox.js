// Renderer for Chatbox
const username = document.getElementById("username")
let targetID = window.electronAPI.convoId;
// window.electronAPI.getInfo((inputUser, inputCID) => {
//     username.innerText = inputUser
//     targetID = Number(inputCID)
//     const results = window.electronAPI.getMessages(targetID)
//     updateChatTable(results)
// })
const testbutton = document.getElementById("testbutton")
// testbutton.onclick = () => {testbutton.innerText = targetID}
testbutton.innerText=targetID
username.innerText = window.electronAPI.userId


function updateChatTable(get_results) {
    const table = document.getElementById("chatStyle");

    // Clear existing messages
    table.innerHTML = "";

    get_results.forEach(message => {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        // Determine whether the message was sent by the logged-in user
        const isSelf = Number(message.senderID) === Number(login_result.uid);

        cell.className = isSelf ? "selfMsg" : "otherMsg";

        // Determine the sender's display name
        const sender = isSelf ? username : otherUsername;

        cell.textContent = `${sender}: ${message.message_json}`;

        row.appendChild(cell);
        table.appendChild(row);
    });
}

// window.electronAPI.getInfo((value) => {
//     username.innerText = value
// })
