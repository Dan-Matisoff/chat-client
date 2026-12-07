window.versions.login();

const information = document.getElementById('info')

var user_status = "Peppy"

let chumroll = document.getElementById('chumroll')
information.innerText = chumroll.lastChild
while (chumroll.firstChild)
{
    chumroll.removeChild(chumroll.lastChild)
}

var chumList = ["Cyan","Nico","Anna","Az","Caz","Hatsune Miku"]

for (var i = 0; i < chumList.length; i++)
{
    const btn = document.createElement('button');
    btn.className = 'chumButton'
    btn.textContent = chumList.at(i)

    btn.onclick = function(event) {
        window.versions.chatBox(btn.textContent)
    }
    const tableItem = document.createElement("TD")
    tableItem.appendChild(btn)
    const tableRow = document.createElement("TR")
    tableRow.appendChild(tableItem)
    chumroll.appendChild(tableRow)
}
// Prompt Template:
const username_template = {
    windowTitle: "New Username",
    elements:[
        {
            type: "header",
            value:"Please enter a new Username!"
        },
        {
			name: "inputUsername",
			type: "input",
			placeholder: "Your Fantastic (or Awful) New Username",
			classes: ["form-control"],
			value: "",
		},
    ],
    buttons: [
		{
			name: "submit",
			classes: ["btn", "btn-primary"],
			value: "Save Changes",
		},
	],
}


document.getElementById("user_edit").onclick = async function(event) {
    console.log("BUTTON CLICKED")
    //document.getElementById("username").innerText = await prompts.spawn(username_template);
}

const status_buttons = document.getElementsByClassName("status");
for (b in status_buttons)
{
    b.onclick = function(event) {
        user_status = b.innerText;
        information.innerText = user_status;
    }
}


/*
let buttonList = document.getElementsByClassName('chumButton')
for (const button in buttonList)
{
    
    button.addEventListener('click', () => {
        window.versions.chatBox()
        information.innerText = "Something Else"
    })
}
    */