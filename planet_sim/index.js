//global variables inside session or local storage
let systems = new Map();
let recentlyDeleted = new Map();
let currSystem; // current system name
let isLoaded; // whether planet.js should load an existing system or create a new one
let musicVolume; // background music volume
let soundVolume; // sound effects volume


//global elements
let main = document.querySelector("main");
let newGameBtn = document.querySelector("#newGame");
let loadGameBtn = document.querySelector("#loadGame");
let settingBtn = document.querySelector("#setting");
let resetAllBtn = document.querySelector("#reset");
let guideBtn = document.querySelector("#guide");
//button sound
let btnSound = document.querySelector("#btn_click");
let buttons = document.querySelectorAll("button");
let bgm = document.querySelector("#bgm");
//name query box dialog
let inputQueryBox = document.querySelector("#query_name");
let inputQueryText = document.querySelector("#query_name p");
let nameInput = document.querySelector("#query_name input");
let confirmNameBtn = document.querySelector("#confirm_name");
let cancelNameBtn = document.querySelector("#cancel_name");
//query box dialog
let queryBox = document.querySelector("#query");
let queryBoxText = document.querySelector("#query p");
let confirmQueryBtn = document.querySelector("#confirm_query");
let cancelQueryBtn = document.querySelector("#cancel_query");
//message box dialog
let msgBox = document.querySelector("#msg_box");
let msgText = document.querySelector("#msg_box p");
let closeMsgBtn = document.querySelector("#msg_box button");
//selection box dialog
let selectionBox = document.querySelector("#selectionBox");
let checkBoxList = document.querySelector("#checkBoxList");
let restoreBtn = document.querySelector("#confirm_restore");
let cancelRestoreBtn = document.querySelector("#cancel_restore");
//saving box dialog
let gameSaves = document.querySelector("#game_saves");
let closeSavesBtn = document.querySelector("#game_saves button");
//game save cards
let gameSaveCards = document.querySelector(".cardStack");
let deletedBtn = document.querySelector("#deleted");
let jsonLoadBtn = document.querySelector("#jsonLoad");
//JSON drop zone
let jsonDropZone = document.querySelector("#jsonDropZone");
let jsonTextInput = document.querySelector("#jsonTextInput");
let jsonFileInput = document.querySelector("#jsonFileInput");
let selectFileBtn = document.querySelector("#selectFile");
let jsonSubmitBtn = document.querySelector("#submitJSON");
//setting
let setting = document.querySelector("#setting_box");
let musicInput = document.querySelector("#musicVolume");
let soundInput = document.querySelector("#soundEffect");
let resetMusicBtn = document.querySelector("#resetMusicVolume");
let resetSoundBtn = document.querySelector("#resetSoundVolume");
let settingConfirmBtn = document.querySelector("#settingConfirm");
let settingCancelBtn = document.querySelector("#settingCancel");


//a function that will reload game save cards according to current systems map
function loadGameSaveCards() {
    //delete everything from card stack first
    gameSaveCards.replaceChildren();
    //add it one by one again
    systems.forEach((val, key) => {
        let gameSaveCard = document.createElement("div");
        //might not be a good idea to set the id to key, can have id conflicts
        gameSaveCard.classList.add("glass", "gameCard");
        gameSaveCard.innerHTML = `
            <p>${key}</p>
            <div>
                <button id="load" class="glass">load</button>
                <button id="edit" class="glass">edit</button>
                <button id="delete" class="glass">delete</button>
            </div>`;
        //load the div into game saves
        gameSaveCards.appendChild(gameSaveCard);
    });
}

//parse the local storage to restore the map upon entering this page
//if this event listener is not added, when returning to this page, nothing will be called
window.addEventListener("pageshow", () => {
    //remove all child from game saves first, in the case of returning to this page, duplicates will appear
    gameSaveCards.replaceChildren();
    //restore the systems map 
    let systems_json = localStorage.getItem("systems");
    systems = new Map((JSON.parse(systems_json) || [])
        .map(([outerKey, innerMap]) => [outerKey, new Map(innerMap)]));
    console.log(systems_json)
    loadGameSaveCards();
    //restore music volume
    let storedMusicVolume = localStorage.getItem("musicVolume");
    if (storedMusicVolume === null) {
        bgm.volume = musicVolume = musicInput.value = 0.5;
        updateLocalVolumeStorage(true, false);
    }
    else
        bgm.volume = musicVolume = musicInput.value = Number(storedMusicVolume);
    //restore sound effect volume
    let storedSoundVolume = localStorage.getItem("soundVolume");
    if (storedSoundVolume === null) {
        btnSound.volume = soundVolume = soundInput.value = 0.5;
        updateLocalVolumeStorage(false, true);
    }
    else
        btnSound.volume = soundVolume = soundInput.value = Number(storedSoundVolume);
    //if user just reset, show a reset successful message box
    if (sessionStorage.getItem("finishedReset") !== null) {
        sessionStorage.removeItem("finishedReset");
        showMessageBox("Reset successful");
    }
});

//play button sound whenever a button is clicked
buttons.forEach((button) => {
    button.addEventListener("click", () => { btnSound.play(); });
});

//start playing the bgm the moment user clicked anything
document.addEventListener("click", () => { bgm.play(); });

//the three parameters are boolean values, update if true
function updateLocalStorage(updateSystems, updateCurrSystem, updateIsLoaded) {
    if (updateSystems) {
        console.log(systems);
        localStorage.setItem("systems", JSON.stringify([...systems]
            .map(([key, val]) => [key, [...val]])));
    }
    if (updateCurrSystem)
        localStorage.setItem("currSystem", currSystem);
    if (updateIsLoaded)
        localStorage.setItem("isLoaded", isLoaded);
}

//update music volume and sound volume
function updateLocalVolumeStorage(updateMusicVolume, updateSoundVolume) {
    if (updateMusicVolume)
        localStorage.setItem("musicVolume", musicVolume);
    if (updateSoundVolume)
        localStorage.setItem("soundVolume", soundVolume);
}

//update recently deleted systems to session storage
function updateSessionStorage() {
    sessionStorage.setItem("recentlyDeleted", JSON.stringify([...recentlyDeleted]
        .map(([key, val]) => [key, [...val]])));
}

//TODO: get recently deleted systems from session storage
function getDeletedFromSessionStorage() {
    let deleted_json = sessionStorage.getItem('recentlyDeleted');
    return new Map((JSON.parse(deleted_json) || [])
        .map(([key, val]) => [key, new Map(val)]));
}

//show input query box
function showInputQueryBox(text) {
    inputQueryText.textContent = text;
    inputQueryBox.showModal();
}

//clear the input content when this box closes
inputQueryBox.addEventListener("close", () => { nameInput.value = ""; });

//show query box
function showQueryBox(text) {
    queryBoxText.textContent = text;
    queryBox.showModal();
}

//show message box
function showMessageBox(text) {
    msgText.textContent = text;
    msgBox.showModal();
}

//an async function to show the input query box and get name, note that this function only check for name duplicates inside systems map
//returns an object {cancelled: boolean, inputError: boolean, success: boolean, name: string or undefined}
async function getSystemInputFromQueryBox(text) {
    showInputQueryBox(text);
    let name = "";
    let result = await new Promise((resolve) => {
        let result = {
            cancelled: false,
            inputError: false,
            errorText: undefined,
            success: false,
            name: undefined
        }
        function cancelBtnFunc() {
            removeBothListener();
            result.cancelled = true;
            resolve(result);
        }
        function confirmBtnFunc() {
            name = nameInput.value.toLowerCase();
            console.log(name, "from getInputFromQueryBox")
            let err_text = "";
            if (name === "")
                err_text += "[system name cannot be empty]\n";
            if (systems.has(name))
                err_text += `[system name "${name}" already occupied]`;
            console.log(err_text)
            console.log(systems, "system map")
            if (err_text !== "") {
                showMessageBox(err_text);
                removeBothListener(); // remember to remove listeners when name is not valid
                result.inputError = true;
                result.errorText = err_text
                resolve(result);
                return;
            }
            removeBothListener();
            result.success = true;
            result.name = name;
            resolve(result);
        }
        //remove both listener when resolving promise
        function removeBothListener() {
            cancelNameBtn.removeEventListener("click", cancelBtnFunc);
            confirmNameBtn.removeEventListener("click", confirmBtnFunc);
        }
        cancelNameBtn.addEventListener("click", cancelBtnFunc);
        confirmNameBtn.addEventListener("click", confirmBtnFunc);
    });
    return result;
}

//this function only get the input from name query box, nothing else
//since this function uses name input box temporarily, the placeholder need to be altered
async function getInputFromQueryBox(text) {
    nameInput.placeholder = "";
    showInputQueryBox(text);
    let result = await new Promise((resolve) => {
        function cancelBtnFunc() {
            removeBothListener();
            resolve({ cancelled: true });
        }
        function confirmBtnFunc() {
            removeBothListener();
            resolve({ cancelled: false, text: nameInput.value.toLowerCase() });
        }
        function removeBothListener() {
            cancelNameBtn.removeEventListener("click", cancelBtnFunc);
            confirmNameBtn.removeEventListener("click", confirmBtnFunc);
        }
        cancelNameBtn.addEventListener("click", cancelBtnFunc);
        confirmNameBtn.addEventListener("click", confirmBtnFunc);
    })
    nameInput.placeholder = "system name";
    return result;
}

//show query box and get whether the user clicked confirm or cancel
async function getConfirmFromQueryBox(text) {
    showQueryBox(text);
    let result = await new Promise((resolve) => {
        function confirm() { removeBothListener();  resolve(true); }
        function cancel() { removeBothListener();  resolve(false); }
        function removeBothListener() {
            confirmQueryBtn.removeEventListener("click", confirm);
            cancelQueryBtn.removeEventListener("click", cancel);
        }
        confirmQueryBtn.addEventListener("click", confirm);
        cancelQueryBtn.addEventListener("click", cancel);
    })
    return result;
}

newGameBtn.addEventListener("click", async () => {
    let result = await getSystemInputFromQueryBox("Enter system name");
    console.log("foo" ,result)
    if (!result.success)
        return;
    isLoaded = false;
    currSystem = result.name;
    updateLocalStorage(false, true, true);
    window.location.href = "planet.html";
})

//unblur main when game save is closed
closeSavesBtn.addEventListener("click", () => { main.style.filter = "none"; });
//show the game save dialog when load game is clicked
loadGameBtn.addEventListener("click", () => {
    gameSaves.showModal();
})

//event delegation on game save cards
gameSaveCards.addEventListener("click", async (event) => {
    let target = event.target;
    let currCard = target.closest(".gameCard");
    let name = currCard?.querySelector("p").textContent; // game save's name
    //load game button is clicked
    if (target.id === "load") {
        //find the parent div first, then traverse downward to find name tag
        currSystem = name;
        isLoaded = true;
        updateLocalStorage(false, true, true);
        //enter game page
        window.location.href = "planet.html";
    }
    //edit game save name button is clicked
    if (target.id === "edit") {
        showInputQueryBox("Enter new name for current game save");
        //if cancel is clicked, just remove the content
        cancelNameBtn.addEventListener("click", () => { inputQueryText.textContent = ""; });
        //if confirm is clicked
        confirmNameBtn.addEventListener("click", () => {
            let newName = nameInput.value.toLowerCase();
            if (newName === name)
                return; // nothing needs to be done
            if (systems.has(newName)) {
                showMessageBox(`[name "${newName}" already occupied]`);
                return; // name already occupied
            }
            //we change the key in map
            let val = systems.get(name);
            systems.delete(name);
            systems.set(newName, val);
            //update the local storage
            updateLocalStorage(true, false, false);
            //change the text on game save card
            target.closest(".gameCard").querySelector("p").textContent = newName;
            showMessageBox(`[game save name changed to "${newName}"]`);
        }, { once: true })
    }
    //delete game save button is clicked
    if (target.id === "delete") {
        let originalName = name; // prepared for the last if in the last if block
        let proceed = await getConfirmFromQueryBox(`Are you sure to delete system "${name}"\n[click "confirm" to proceed]`);
        if (!proceed)
            return;
        //TODO: check if there's a same key in session storage's map
        recentlyDeleted = getDeletedFromSessionStorage();
        if (recentlyDeleted.has(name)) {
            let result = await getSystemInputFromQueryBox(`"${name}" already exists in "Recently deleted"\n[click "cancel" to overwrite OR rename current system]`);
            //return if user entered nothing or yet another duplicate in systems map
            console.log(result)
            if (result.inputError) {
                showMessageBox(result.errorText);
                return;
            }
            //user entered a duplicate in recently deleted
            if (result.success && recentlyDeleted.has(result.name)) {
                showMessageBox(`["${result.name} also exists in "Recently Deleted", try again later]`);
                return;
            }
            //user finally entered correctly, we still need an if block since result.cancel === true should just skip all these
            if (result.success)
                name = result.name;
        }
        console.log(name)
        //set the deleted system into session storage
        recentlyDeleted.set(name, systems.get(originalName));
        console.log(recentlyDeleted)
        updateSessionStorage();
        //delete current system from map
        systems.delete(originalName);
        //update systems' local storage
        updateLocalStorage(true, false, false);
        //delete game saves card
        currCard.remove();
        showMessageBox(`deletion successful\n[you can restore "${name}" in "deleted" during current session]`)
    }
})

//restore content deleted in current session
deletedBtn.addEventListener("click", async () => {
    //remove all checkbox div from the checkbox list to prevent duplicates
    checkBoxList.replaceChildren();
    //retrieve recently deleted from session storage
    recentlyDeleted = getDeletedFromSessionStorage();
    //set the recently deleted selection box
    for (let key of recentlyDeleted.keys()) {
        let checkBox = document.createElement("div");
        checkBox.classList.add("checkBox");
        checkBox.innerHTML = `
            <input type="checkbox">
            <p>${key}</p>`
        checkBoxList.appendChild(checkBox);
    }
    selectionBox.showModal();
    //a map to store the checked systems name and div
    let checkedSystem = new Map();
    //this function will be passed into the event listener for "change" later
    function getCheckedSystems(event) {
        let target = event.target;
        console.log(target)
        let targetName = target.nextElementSibling.textContent;
        if (target.checked) {
            console.log("checked")
            checkedSystem.set(targetName, target.closest(".checkBox"));
        }
        else {
            console.log("unchecked")
            checkedSystem.delete(targetName);
        }
    }
    let toRestore = await new Promise((resolve) => {
        restoreBtn.addEventListener("click", () => { resolve(true); }, { once: true });
        cancelRestoreBtn.addEventListener("click", () => { resolve(false); }, { once: true });
        checkBoxList.addEventListener("change", getCheckedSystems);
    })
    //delete the "change" listener after promise is fulfilled
    checkBoxList.removeEventListener("change", getCheckedSystems);
    if (!toRestore)
        return;
    console.log(checkedSystem, "checksystem")
    //nothing is checked
    if (checkedSystem.length === 0)
        return;
    //restore the planets one by one into systems map
    for (let [name, box] of checkedSystem) {
        console.log(name)
        let originalName = name;
        //save the system info first, the name will be modified later if there's duplicates
        let systemInfo = recentlyDeleted.get(name);
        //if systems map already have such name, ask user to change the name of to be restored system
        if (systems.has(name)) {
            let result = await getSystemInputFromQueryBox(`"${name}" already exists, enter a new name\n[click cancel to abandon restore]`);
            console.log(result)
            //if user enter another duplicate, just continue and let them try again next time
            if (result.cancelled)
                continue;
            if (result.inputError) {
                showMessageBox(result.errorText);
                continue;
            }
            //input is a success, we can now read the name property
            name = result.name;
        }
        //set the deleted back into systems map and update local storage
        systems.set(name, systemInfo);
        updateLocalStorage(true, false, false);
        //reload the game saves dialog
        loadGameSaveCards();
        //remove the restored one from recently deleted map as well as checkbox
        recentlyDeleted.delete(originalName);
        updateSessionStorage();
        box.remove();
    }
})

jsonTextInput.placeholder = `Paste your systems JSON here, or drag and drop a .json file...
(Note: Each system must contain a "sun" object at the center; planet and system name are case insensitive)

Format expected:
[
  [
    "system_name",
    [
      ["sun", {"radius": "34", "orbit": "0", "color": "#ffa500", "period": "0", "center": "sun"}],
      ["planet_name", {"radius": "16", "orbit": "240", "color": "#29b6f6", "period": "8.0", "center": "sun"}],
      ["moon_name", {"radius": "5", "orbit": "40", "color": "#cfd8dc", "period": "2.0", "center": "planet_name"}]
    ]
  ]
]`;

//open json input box
jsonLoadBtn.addEventListener("click", () => {
    //TODO: warn user that this mode is in testing phase
    jsonDropZone.showModal();
});

//let select file button activate file input
selectFileBtn.addEventListener("click", async () => {
    //before opening file folder, check if current text area is empty
    if (jsonTextInput.value.trim().length != 0) {
        let discard = await getConfirmFromQueryBox("Are you sure to discard the current text in input area?");
        if (discard)
            jsonTextInput.value = "";
    }
    //open file folder to let user select file
    jsonFileInput.click();
    let file;
    let result = await new Promise((resolve) => {
        jsonFileInput.addEventListener("change", (event) => {
            file = event.target.files[0];
            //nothing is selected
            if (!file) {
                resolve({ isValid: false });
                return;
            }
            //file type is not .json
            if (file.type !== "application/json") {
                resolve({ isValid: false, errorText: "[Please select a JSON file]" });
                return;
            }
            resolve({ isValid: true });
        })
    }, { once: true });
    //handle errors
    if (!result.isValid) {
        if (result.errorText === undefined)
            return;
        showMessageBox(result.errorText);
        return;
    }
    let fileText = await file.text();
    jsonTextInput.value += fileText;
});

//enable drag file and drop function
jsonTextInput.addEventListener("dragover", (event) => {
    //prevent the text area's default behavior
    event.preventDefault();
    let items = event.dataTransfer?.items;
    //whether the files hovering above drop zone contains a json file
    let containsJSON = false;
    for (let item of items) {
        if (item.type === "application/json")
            containsJSON = true;
    }
    if (containsJSON) 
        event.dataTransfer.dropEffect = "copy";
    else //don't allow drop since there's no json file
        event.dataTransfer.dropEffect = "none";
})

//if dragover is not prevented, drop's listener will never fire
window.addEventListener("dragover", (event) => { event.preventDefault(); });
//if the file is dropped elsewhere, also prevent the browser from opening it
window.addEventListener("drop", (event) => { event.preventDefault(); });

//filter the dropped files
jsonTextInput.addEventListener("drop", async (event) => {
    //prevent the file to be automatically opened by browser in a new tab
    event.preventDefault();
    //event.dataTransfer only exists the split moment when drop event happens
    let files = event.dataTransfer?.files;
    //again, query if user want to clear text box
    if (jsonTextInput.value.trim().length !== 0) {
        let discard = await getConfirmFromQueryBox("Are you sure to discard the current text in input area?");
        if (discard)
            jsonTextInput.value = "";
    }
    let fileText = "";
    for (let file of files) {
        console.log(file.type)
        if (file.type === "application/json") {
            let currText = await file.text();
            fileText += currText;
        }
    }
    jsonTextInput.value += fileText;
});

//user submit the json text, check for errors
jsonSubmitBtn.addEventListener("click", async () => {
    let text = jsonTextInput.value.toLowerCase();
    if (text.trim().length === 0) {
        showMessageBox("[Cannot submit empty JSON text]");
        return;
    }
    let tempMap;
    try {
        tempMap = new Map(JSON.parse(text)
            .map(([key, val]) => [key, new Map(val)]));
    }
    catch {
        showMessageBox("[JSON text invalid]");
        return;
    }
    //error checks
    let errorText = ""; // critical bug, do not create
    let cautionText = ""; // minor issues, can create
    //checking the systems map
    for (let [key, val] of tempMap.entries()) {
        if (systems.has(key))
            errorText += `[ERROR: system name "${key}" already occupied]\n\n`;
        if (!(val instanceof Map)) {
            errorText += `[ERROR: system "${key}" info is incorrect]\n\n`;
            continue;
        }
        if (!val.has("sun"))
            errorText += `[ERROR: system "${key}" doesn't have "sun"]\n\n`;
        //checking the planets map
        for (let [innerKey, innerVal] of val.entries()) {
            //planet info is not an object
            if (typeof innerVal !== "object") {
                errorText += `[ERROR: planet "${innerKey}" in system "${key}" info is invalid]\n\n`;
                continue;
            }
            //planet info is an object but lacks some properties
            if (!Object.hasOwn(innerVal, "radius") || !Object.hasOwn(innerVal, "orbit") || !Object.hasOwn(innerVal, "color")
                || !Object.hasOwn(innerVal, "period") || !Object.hasOwn(innerVal, "center")) {
                errorText += `[ERROR: planet "${innerKey}" in system "${key}" info lacks properties]\n\n`;
                continue;
            }
            //both sun and ordinary planets can use these error check
            if (Number(innerVal.radius) <= 0)
                errorText += `[ERROR: planet "${innerKey}" in system "${key}" radius cannot be negative OR radius NAN]\n\n`;
            if (!CSS.supports("color", innerVal.color))
                errorText += `[ERROR: planet "${innerKey}" in system "${key}" color is invalid]\n\n`;
            //current planet is the sun, modified the acceptable errors too
            if (innerKey === "sun") {
                if (innerVal.orbit !== "0") {
                    cautionText += `[CAUTION: system "${key}" sun's orbit should be 0]\n\n`;
                    innerVal.orbit = "0";
                }
                if (innerVal.period !== "0") {
                    cautionText += `[CAUTION: system "${key}" sun's period should be 0]\n\n`;
                    innerVal.period = "0";
                }
                if (innerVal.center !== "sun") {
                    cautionText += `[CAUTION: system "${key}" sun's center should be itself]\n\n`;
                    innerVal.center = "sun";
                }
            }
            //ordinary planet
            else {
                if (innerKey.length === 0)
                    errorText += `[ERROR: system "${key}" contains a planet with no name]\n\n`;
                if (Number(innerVal.orbit) <= 0)
                    errorText += `[ERROR: planet "${innerKey}" in system "${key}" orbit cannot be negative OR orbit NAN]\n\n`;
                if (Number(innerVal.period) <= 0)
                    errorText += `[ERROR: planet "${innerKey}" in system "${key}" period cannot be negative OR period NAN]\n\n`;
                if (!val.has(innerVal.center))
                    errorText += `[ERROR: planet "${innerKey}" in system "${key}" center does not exist]\n\n`;
            }
        }
    }
    //print the accumulated errors
    if (errorText !== "") {
        showMessageBox(`Critical Errors\n\n${errorText}`);
        return;
    }
    if (cautionText !== "")
        showMessageBox(`Acceptable Errors\n\n${cautionText}`);
    //add the tempMap into systems map, then update local storage, load game saves then clear input box
    tempMap.forEach((val, key) => { systems.set(key, val); });
    updateLocalStorage(true, false, false);
    loadGameSaveCards();
    jsonTextInput.value = "";
    showMessageBox("JSON load successful");
})

//change the music volume constantly when user is dragging volume bar
musicInput.addEventListener("input", () => { bgm.volume = musicInput.value; });
//play the click button sound once when user releases the volume bar
soundInput.addEventListener("change", () => {
    btnSound.volume = soundInput.value;
    btnSound.play();
});

//volume reset buttons
resetMusicBtn.addEventListener("click", () => { musicInput.value = 0.5; });
resetSoundBtn.addEventListener("click", () => { soundInput.value = 0.5; btnSound.play(); });

//open setting when setting button is clicked
settingBtn.addEventListener("click", async () => {
    setting.showModal();
    //note the original volume so it can be restored later
    let originalMusicVolume = musicInput.value;
    let originalSoundVolume = soundInput.value;
    function confirm() {
        bgm.volume = musicVolume = musicInput.value;
        btnSound.volume = soundVolume = soundInput.value;
        updateLocalVolumeStorage(true, true);
        removeBothListener();
    }
    async function cancel() {
        //ask user whether to apply change if volume is changed
        if (musicInput.value !== originalMusicVolume || soundInput.value !== originalSoundVolume) {
            let confirm = await getConfirmFromQueryBox("Apply change?");
            //user consented
            if (confirm) {
                bgm.volume = musicVolume = musicInput.value;
                btnSound.volume = soundVolume = soundInput.value;
                updateLocalVolumeStorage(true, true);
                removeBothListener();
                return;
            }
        }
        //nothing is changed or user does not consent to change
        musicInput.value = originalMusicVolume;
        soundInput.value = originalSoundVolume;
        removeBothListener();
    }
    function removeBothListener() {
        settingConfirmBtn.removeEventListener("click", confirm);
        settingCancelBtn.removeEventListener("click", cancel);
    }
    settingConfirmBtn.addEventListener("click", confirm);
    settingCancelBtn.addEventListener("click", cancel);
});

//reset all button
resetAllBtn.addEventListener("click", async () => {
    let result = await getInputFromQueryBox(`Are you certain to reset and delete everything?\n[must enter "confirm" to proceed with this operation]`);
    if (result.cancelled)
        return;
    //user clicked confirm, check if the text entered is correct
    if (result.text !== "confirm") {
        showMessageBox("Reset failed");
        return;
    }
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem("finishedReset", "true");
    window.location.reload();
})

//open file when user clicked guide
guideBtn.addEventListener("click", () => {
    window.open("./utils/orbit_simulator_guide.pdf")
});