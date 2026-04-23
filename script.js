const input = document.getElementById("noteInput");
const btn = document.getElementById("saveBtn");
const list = document.getElementById("noteList");

let currentfilter = "all"; // Default to showing all notes

const style = document.createElement('style');
style.innerHTML = `
  mark {
    background-color: #ffff00 !important; /* Bright Yellow */
    color: #000000 !important;           /* Black Text */
    padding: 0px 2px;
    border-radius: 3px;
  }
`;
document.head.appendChild(style);


// Load notes from memory or start empty
let notes = JSON.parse(localStorage.getItem("myNotes")) || [];

function showNotes(filter = "all") {
    notes.sort((a, b) => b.pinned - a.pinned); // Pinned notes will appear first
    currentfilter = filter; // Update the global filter state
    list.innerHTML = ""; // Clear the screen first
    
    notes.forEach((note, index) => {
        if (filter !== "all" && note.page !== filter) 
            return; // Skip notes that don't match the current category
        
        let li = document.createElement("li");

        li.style.marginBottom = "10px";
        li.style.display = "flex";
        li.style.justifyContent = "space-between";
        li.style.alignItems = "center";
        li.style.backgroundColor = "#f0f0f0";
        li.style.padding = "15px";
        li.style.borderRadius = "8px";
        li.style.boxShadow = "0 2px 5px rgba(0, 0, 0, 0.1)";
        

li.innerHTML = `
    <div>
        <span class="note-text" style="cursor:pointer; font-weight:500;
        font-family:${note.font ||'Arial'}; color:${note.color || 'black'}
        ">${note.text}</span>
        <br>
        <small style="color:gray; font-size:0.7rem;">${note.time}</small>
    </div>
`;


        //edit button
        let editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.style.color = "white";
        editBtn.style.backgroundColor = "blue";
        editBtn.style.border = "none";
        editBtn.style.padding = "5px";
        editBtn.style.cursor = "pointer";
        editBtn.style.marginRight = "5px";

        editBtn.onclick = function() {
            // 1. Prompt the user for a new note
            let currentNote = notes[index].text;
            let newNote = prompt("Edit your note:", currentNote);

            // 2. If they entered something, update the note
            if (newNote !== null && newNote.trim() !== "") {
            //3 Update the note in the array
                notes[index].text = newNote.trim();
                saveAndRefresh();

            //4 Save the updated array back to memory
                localStorage.setItem("myNotes", JSON.stringify(notes));
                showNotes(); // Redraw the list to show the updated note
            }
        };

        let deleteBtn = document.createElement("button");

       deleteBtn.textContent = "Delete";
       deleteBtn.style.color = "white";
       deleteBtn.style.backgroundColor = "red";
       deleteBtn.style.border = "none";
       deleteBtn.style.padding = "5px";
       deleteBtn.style.cursor = "pointer";

// DELETE ACTION
deleteBtn.onclick = function () {

    // store deleted note for undo
    let deletedNote = notes[index];

    // remove note
    notes.splice(index, 1);

    // save updated notes
    localStorage.setItem("myNotes", JSON.stringify(notes));

    // refresh UI (FIXED VARIABLE NAME)
    showNotes(currentfilter);

    // undo popup
    showUndoToast(deletedNote);
};

function showUndoToast(deletedNote) {
    let undo = document.createElement("div");

    undo.innerHTML = `Note deleted <button>Undo</button>`;
    undo.style.position = "fixed";
    undo.style.bottom = "20px";
    undo.style.right = "20px";
    undo.style.background = "black";
    undo.style.color = "white";
    undo.style.padding = "10px";
    undo.style.borderRadius = "8px";

    document.body.appendChild(undo);

    undo.querySelector("button").onclick = function () {
        notes.push(deletedNote);
        localStorage.setItem("myNotes", JSON.stringify(notes));
        showNotes(currentfilter);
        undo.remove();
    };

    setTimeout(() => undo.remove(), 5000);
}

        li.appendChild(editBtn);
        li.appendChild(deleteBtn);
        list.appendChild(li);
    });
}

btn.onclick = function() {
    if (input.value.trim() === "") return;

    let noteObject = {
        text: input.value,
        time : new Date().toLocaleString(),
        font: document.getElementById("fontSelect").value,
        color: document.getElementById("colorPicker").value,
        page: document.getElementById("pageSelect").value,
        pinned: false
    };
    
    notes.push(noteObject);
    localStorage.setItem("myNotes", JSON.stringify(notes));
    input.value = "";
    showNotes(currentfilter);
};

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
}

/* FILTER BUTTONS */
function showNotesByPage(page) {
    showNotes(page);
}

// Initial call to show notes when page opens
showNotes();

const searchInput = document.getElementById("searchInput");

searchInput.oninput = function() {
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    notes.forEach((note, index) => {
        // Find the specific card on the screen using its index
        const allCards = document.querySelectorAll("#noteList li");
        const card = allCards[index];
        const textSpan = card.querySelector(".note-text");

        if (searchTerm === "") {
            // If search is empty, show original text and show the card
            textSpan.innerHTML = note.text;
            card.style.display = "flex";
            return;
        }

        if (note.text.toLowerCase().includes(searchTerm)) {
            card.style.display = "flex";
            
            // Highlight Magic:
            // We use a "Regular Expression" to find the search term and wrap it in <mark>
            const regex = new RegExp(`(${searchTerm})`, "gi");

            const highlightedText = note.text.replace(regex, `<mark>$1</mark>`);
            textSpan.innerHTML = highlightedText;
        } else {
            card.style.display = "none";
        }
    });
};

// Let users press "Enter" instead of clicking the button
input.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        btn.click(); // This literally "clicks" the button for you
    }
});



