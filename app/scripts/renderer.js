const login_result = await window.versions.login();

const information = document.getElementById('info')

if (login_result === -1) { document.getElementById("TITLE").innerText = "AUTHENTICATION FAILED. PLEASE RESTART APPLICATION." }
else {
    document.getElementById("username").innerText = login_result.username
    information.innerText = "User ID: " + login_result.uid
}

function filterConversations(conversations) {
    const grouped = new Map();

    // Group entries by convoID
    for (const entry of conversations) {
        if (!grouped.has(entry.convoID)) {
            grouped.set(entry.convoID, []);
        }

        grouped.get(entry.convoID).push(entry);
    }

    const result = [];

    // Keep only one entry per convoID
    for (const [convoID, users] of grouped) {
        const otherUsers = users.filter(user => user.userID !== Number(login_result.uid));

        if (otherUsers.length > 0) {
            // Include the conversation, but exclude userID 1
            result.push(otherUsers[0]);
        } else {
            // User 1 is the only participant
            result.push(users[0]);
        }
    }

    return result;
}

var user_status = "Peppy"

async function refresh_convos() {
    const convo_list = filterConversations(await window.versions.getConvos());

    let chumroll = document.getElementById('chumroll')
    //information.innerText = chumroll.lastChild
    while (chumroll.firstChild) {
        chumroll.removeChild(chumroll.lastChild)
    }

    var chumList = ["Cyan", "Nico", "Anna", "Az", "Caz", "Hatsune Miku"]



    for (var i = 0; i < convo_list.length; i++) {
        const btn = document.createElement('button');
        btn.className = 'chumButton'
        btn.textContent = convo_list.at(i).username
        const inputID = convo_list.at(i).convoID

        btn.onclick = function (event) {
            window.versions.chatBox(btn.textContent,inputID)
        }
        const tableItem = document.createElement("TD")
        tableItem.appendChild(btn)
        const tableRow = document.createElement("TR")
        tableRow.appendChild(tableItem)
        chumroll.appendChild(tableRow)
    }
}
refresh_convos();
document.getElementById("refresh_button").onclick = () => refresh_convos();
document.getElementById("convo_add_button").onclick = () => window.versions.addConvo();

document.getElementById("user_edit").onclick = async function (event) {
    console.log("BUTTON CLICKED")
    //document.getElementById("username").innerText = await prompts.spawn(username_template);
}


// const status_buttons = document.getElementsByClassName("status");
// for (b in status_buttons)
// {
//     b.onclick = function(event) {
//         user_status = b.innerText;
//         information.innerText = user_status;
//     }
// }
