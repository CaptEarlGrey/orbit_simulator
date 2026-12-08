//global elements
let main = document.querySelector("main");
let starfield = document.querySelector("#starfield");
let sun = document.querySelector("#sun");
let space = document.querySelector("#space");
//button and planet sound
let btnSound = document.querySelector("#btn_click");
let planetSound = document.querySelector("#planet_click");
let buttons = document.querySelectorAll("button");
let clickables = document.querySelectorAll(".selectable");
//background music
let bgm = document.querySelector("#bgm");
//front page inputs
let createBtn = document.querySelector("#create");
let nameInput = document.querySelector("#name");
let radiusInput = document.querySelector("#radius");
let orbitInput = document.querySelector("#orbit");
let colorInput = document.querySelector("#color");
let periodInput = document.querySelector("#period");
let centerInput = document.querySelector("#center");
//message box dialog
let msgBox = document.querySelector("#error");
let error_text = document.querySelector("#error_message");
let closeBtn = document.querySelector("#error #close");
//query box dialog
let queryBox = document.querySelector("#query");
let queryMsg = document.querySelector("#queryMsg");
let confirmQuery = document.querySelector("#confirm_query");
let cancelQuery = document.querySelector("#cancel_query");
//tip box dialog
let tipBox = document.querySelector("#tip");
let tipText = document.querySelector("#tip p");
//top left info and reset box
let planetLabel = document.querySelector("#planetLabel label");
let resetAllBtn = document.querySelector("#planetLabel button");
let speedLabel = document.querySelector("#speedLabel label");
let speedResetBtn = document.querySelector("#speedLabel button");
let timeLabel = document.querySelector("#timeLabel label");
let timeResetBtn = document.querySelector("#timeLabel button");
//adjust speed and state buttons
let stateBtn = document.querySelector("#pause");
let speedUpBtn = document.querySelector("#speedUp");
let slowDownBtn = document.querySelector("#slowDown");
//planet card settings
let settingBtn = document.querySelector("#settingBtn");
let setting = document.querySelector("#setting");
let ui = document.querySelector("#ui");
let deleteBtn = document.querySelector(".deleteBtn");
let editBtn = document.querySelector(".editBtn");
//used to drag and draw circle
let canvas = document.querySelector("canvas");
//home and save button
let homeBtn = document.querySelector("#home");
let saveBtn = document.querySelector("#save");
let speakerBtn = document.querySelector("#speaker");


//global variables
let starCount = 200;
//container to store current planets
let planets = new Map(); 
// boolean flag, check if focus is clicked by program
let focusUntrusted = false; 
//normally tip box will close whenever an input box blurred, but we should 
//not close the tip when the input box is blurred due to input box showing
let doCloseTip = true; 
//canvas to drag and draw circle when 'radius' input is clicked
let ctx = canvas.getContext("2d");
//current animation speed
let animationSpeed = 1;
//pass the error message in planet cards to setting button, remember to reset it every time
let get_error_msg = ""; 
//used in timer
let totalTime = 0;
let prevTime = performance.now(); // keep track of last time
//current system name
let systemName;
//the systems map
let systems = new Map();
//only be false when selecting center planet, that is clicking the planet will not open planet card
let doShowPlanetCard = true;
//music and sound volumes
let musicVolume, soundVolume;

//drawing random star field
for (let i = 0; i < starCount; i++){
    let Star = document.createElement("div");
    Star.classList.add("star");
    //star size
    let size = Math.random() * 3 + 1 + "px"; // 1px to 4px
    Star.style.width = size;
    Star.style.height = size;
    //star position
    Star.style.left = Math.random() * 100 + "vw";
    Star.style.top = Math.random() * 100 + "vh";
    //blinking duration
    Star.style.animationDuration = Math.random() * 2 + 1 + "s"; // 1s to 3s
    starfield.appendChild(Star);
}

//set sun's shadow
sun.style.setProperty("--shadow", "50rem");
sun.style.setProperty("--base-color", "orange");
sun.title = "sun";

//add sun into the planets map
planets.set("sun", {
    radius: "30", orbit: "0", color: "#ffa500", period: "0", center: "sun"
});

//completely reconstruct current system from a map
function reconstruct_system(planetsMap) {
    //first we modify the sun separately
    let sunInfo = planetsMap.get("sun");
    sun.style.width = `${sunInfo.radius * 2}rem`;
    sun.style.height = `${sunInfo.radius * 2}rem`;
    sun.style.color = sunInfo.color;
    planetsMap.delete("sun");

    //this helper function will reconstruct a chain of planet until reaching the sun
    //if key is not inside planetsMap, it means that planet is already created
    function reconstruct_helper(planetsMap, key) {
        let val = planetsMap.get(key);
        //if the map contains current planet center, go and create the center planet first
        if (planetsMap.has(val.center))
            reconstruct_helper(planetsMap, val.center);
        createPlanet(key, val.radius, val.orbit, val.color, val.period, val.center);
        //whenever a planet is created, remove it from map
        planetsMap.delete(key);
    }

    //we iterate the map while calling the helper
    planetsMap.forEach((val, key) => { reconstruct_helper(planetsMap, key); });
}

let isLoaded = localStorage.getItem("isLoaded");
systemName = localStorage.getItem("currSystem");
//restore the systems map
function getSystemsFromLocalStorage() {
    let systems_json = localStorage.getItem("systems");
    return new Map((JSON.parse(systems_json) || [])
        .map(([key, val]) => [key, new Map(val)]));
}
systems = getSystemsFromLocalStorage();
//only create starting planets when user clicked new game
if (isLoaded === "false") {
    //create a few planets before running
    createPlanet("venus", "14", "180", "#e3bb76", "6.15", "sun")
    createPlanet("mars", "12", "400", "#ff7043", "18.0", "sun");
    createPlanet("earth", "16", "280", "#29b6f6", "10.0", "sun");
}
//load system when user clicked load
if (isLoaded === "true") {
    //we clear all the input box if the game is loaded
    clearMainInputs();
    //cannot use 'planets' map since reconstruct_system will call createPlanet
    let planetsMap = systems.get(systemName);
    //starts reconstructing system when this window finished loading
    window.addEventListener("load", () => { reconstruct_system(planetsMap); });
}

//restore the volumes
musicVolume = localStorage.getItem("musicVolume");
soundVolume = btnSound.value = planetSound.value = localStorage.getItem("soundVolume");

//save the systems map to local storage
saveBtn.addEventListener("click", () => {
    systems.set(systemName, planets);
    localStorage.setItem("systems", JSON.stringify([...systems]
        .map(([key, val]) => [key, [...val]])));
    showMessageBox(`[system "${systemName}" saved to local storage]`);
});

//compare current system to the one in local storage, return true if there's change or doesn't exist yet
function hasChange() {
    let saved = getSystemsFromLocalStorage();
    let savedPlanets = saved.get(systemName);
    //if their size is not same, there's definetly change
    if (savedPlanets?.size !== planets?.size)
        return true;
    //compare the key value one by one
    for (let [planet, info] of planets.entries()) {
        if (!savedPlanets.has(planet))
            return true;
        let savedInfo = savedPlanets.get(planet);
        if (info.radius !== savedInfo.radius || info.orbit !== savedInfo.orbit || info.color !== savedInfo.color ||
            info.period !== savedInfo.period || info.center !== savedInfo.center)
            return true;
    }
    return false;
}

//go back to home page when home button is clicked
homeBtn.addEventListener("click", async () => {
    if (hasChange()) {
        showQueryBox("Save changes?");
        let save = await new Promise((resolve) => {
            confirmQuery.addEventListener("click", () => { resolve(true); });
            cancelQuery.addEventListener("click", () => { resolve(false); });
        });
        if (save)
            saveBtn.click();
    }
    window.location.href = "index.html";
})

//speaker button
speakerBtn.addEventListener("click", () => {
    if (speakerBtn.classList.contains("muted")) {
        speakerBtn.textContent = "🔊︎";
        bgm.volume = musicVolume;
        bgm.play();
        speakerBtn.classList.replace("muted", "unmuted");
    }
    else {
        speakerBtn.textContent = "🔇︎";
        bgm.volume = 0;
        speakerBtn.classList.replace("unmuted", "muted");
    }
})

//play sound whenever a button or a planet is clicked
buttons.forEach((button) => {
    button.addEventListener("click", () => { btnSound.play(); });
});
clickables.forEach((planet) => {
    planet.addEventListener("click", () => { planetSound.play(); });
});

//add background music
bgm.loop = true; // play bgm infinetly
stateBtn.addEventListener("click", () => {
    if (stateBtn.id === "resume")
        bgm.play();
    else
        bgm.pause();
});

//message box dialog
function showMessageBox(message) {
    error_text.textContent = message;
    msgBox.showModal();
    pauseAllAnimations();
    main.style.filter = "blur(8rem)"
}

//real time tip (won't stop animations)
function showTipBox(tip) {
    tipText.textContent = tip;
    tipBox.show();
}

function pauseAllAnimations() {
    document.getAnimations().forEach((animation) => {
        animation.pause();
    });
}

function resumeAllAnimations() {
    document.getAnimations().forEach((animation) => {
        animation.play();
    });
}

closeBtn.addEventListener("click", () => {
    //only resume all animations if stateBtn is "pause", meaning its currently running
    if (stateBtn.id === "pause")
        resumeAllAnimations();
    main.style.filter = "none";
})

//clear input box in main page
function clearMainInputs() {
    nameInput.value = centerInput.value = radiusInput.value = orbitInput.value = periodInput.value = "";
    colorInput.value = "#ffffff";
}

/**
 * @param checkName whether name duplicate should be checked
 * @returns a report string
 */
function isValid(name, radius, orbit, period, center, checkName) {
    let text = "";
    //planet name empty
    if (name.length === 0)
        text += `[planet name cannot be empty]`
    //center name empty
    if (center.length === 0)
        text += `[center name cannot be empty]`
    //planet name occupied
    if (checkName && planets.has(name))
        text += `[name "${name}" already occupied]\n`
    //orbit center does not exisit
    if (!planets.has(center))
        text += `[center "${center}" does not exist, please modify center first]\n`
    //orbit around itself
    if (name === center)
        text += `[planet "${name}" cannot orbit around itself]\n`
    //radius is negative
    if (radius <= 0)
        text += `[planet "${name}" radius cannot be negative]\n`
    //orbit radius is negative
    if (orbit <= 0)
        text += `[planet "${name}" orbit cannot be negative]\n`
    //period is negative
    if (period <= 0)
        text += `[planet "${name}" period cannot be negative]\n`
    return text;
}

//create planet info card in setting
function create_card(name, info) {
    let card = document.createElement("div");
    card.id = `${name}Card`;
    card.classList.add("glass", "card");
    card.innerHTML = `
        <label id="topLabel">Name: 
            <input id="s_name" type="text" class="glass" minlength="1" maxlength="10" placeholder="name" value="${name}">
        </label>
        <label>Radius: 
            <input id="s_radius" class="glass" type="number" placeholder="planet radius" value="${info.radius}">
        </label>
        <label>Orbit: 
            <input id="s_orbit" class="glass" type="number" placeholder="orbit radius" value="${info.orbit}">
        </label>
        <label>Color: 
            <input id="s_color" class="glass" type="color" placeholder="color" value="${info.color}">
        </label>
        <label>Period: 
            <input id="s_period" class="glass" type="number" placeholder="period (s)" value="${info.period}">
        </label>
        <label>Center: 
            <input id="s_center" class="glass" type="text" minlength="1" maxlength="10" value="${info.center}" placeholder="center">
        </label>
        <button id="editBtn" class="glass">confirm edit</button>
        <button id="deleteBtn" class="glass">delete</button>`
    setting.appendChild(card);
}

//a function to create planet based one the 6 infos, return true if successfully created, false otherwise
//caution: to use this function directly, name and center should be in lower case
function createPlanet(nameVal, radiusVal, orbitVal, colorVal, periodVal, centerVal) {
    //check input validity
    let text = isValid(nameVal, radiusVal, orbitVal, periodVal, centerVal, true);
    if (text.length !== 0) {
        showMessageBox(text);
        return false;
    }
    //planet div
    let planet = document.createElement("div");
    planet.title = nameVal;
    planet.id = nameVal;
    //give it a "selectable" property
    planet.classList.add("selectable");
    let centerDiv = document.querySelector(`#${centerVal}`);
    centerDiv.appendChild(planet);
    //setting planet style
    planet.style.cssText = `
        --base-color: ${colorVal};
        background-color: var(--base-color);
        background: radial-gradient(circle at ${radiusVal * 2 / 3}rem ${radiusVal}rem, white 0, var(--base-color));
        box-shadow: 0 0 var(--shadow) var(--base-color);
        width: calc(${radiusVal}rem * 2);
        height: calc(${radiusVal}rem * 2);
        border-radius: 50%;
        display: grid;
        place-items: center;
        grid-template: 100% / 100%;
        grid-area: 1/1;
        cursor: pointer;`;
    planet.style.setProperty("--shadow", `${radiusVal * 0.3}rem`)
    //create orbit animation
    let keyframe = [
        { transform: `rotate(0deg) translateX(var(--orbit))` },
        { transform: `rotate(360deg) translateX(var(--orbit))` }
    ];
    let options = {
        duration: periodVal * 1000, // need to divide current speed
        easing: "linear",
        iterations: Infinity
    }
    planet.style.setProperty("--orbit", `${orbitVal}rem`);
    let animation = planet.animate(keyframe, options);
    animation.playbackRate = animationSpeed;
    //if in paused state, button id is 'resume'
    if (stateBtn.id === "resume")
        animation.pause();

    //planet info
    let info = {
        radius: radiusVal, orbit: orbitVal, color: colorVal,
        period: periodVal, center: centerVal
    }
    //append it into map
    planets.set(nameVal, info);
    //create planet card in setting
    create_card(nameVal, info);
    //update planet count
    planetLabel.textContent = `Planets: ${planets.size}`;
    return true;
}

//creating planet
createBtn.addEventListener("click", () => {
    //name and center inputs
    let nameVal = nameInput.value.toLowerCase();
    let centerVal = centerInput.value.toLowerCase();
    let radiusVal = radiusInput.value;
    let orbitVal = orbitInput.value;
    let colorVal = colorInput.value;
    let periodVal = periodInput.value;
    let isSuccess = createPlanet(nameVal, radiusVal, orbitVal, colorVal, periodVal, centerVal);
    //clear the input box if successfully created
    if (isSuccess) //clear the input box
        clearMainInputs();
});

//when a planet is clicked, open setting and scroll to its position
space.addEventListener("click", (event) => {
    if (!doShowPlanetCard)
        return;
    let target = event.target;
    //clicked div cannot be selected (not a planet) 
    if (!target.classList.contains("selectable"))
        return;
    let name = target.id;
    //find the respective div in planet card
    let card = setting.querySelector(`#${name}Card`);
    if (ui.classList.contains("closed")) {
        settingBtn.click();
        setTimeout(() => {
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 810);
    }
    else
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
})

//close tipbox except when doCloseTip is set to false
document.addEventListener("focusout", () => {
    if(doCloseTip)
        tipBox.close();
});

//get the orbit radius by letting user click in space to select a position
//use event delegation since some planet cards are later added
document.addEventListener("focusin", async (event) => {
    //event.isTrusted didn't seems to work in this case
    if (focusUntrusted) 
        return;
    //not an orbit input
    if (event.target.id !== "orbit" && event.target.id !== "s_orbit")
        return;
    let orbitInput = event.target; // shadowed global 'orbitInput'
    doCloseTip = false; // do not allow focusout listener to close tip box
    showTipBox("[select planet position in space OR enter orbit radius manually]");
    focusUntrusted = true;
    orbitInput.focus(); // dialog will steal focus away, need to manually re-focus
    doCloseTip = true; // now we can safely close it
    focusUntrusted = false;
    let centerName;
    if (orbitInput.id === "orbit")
        centerName = centerInput.value;
    else // the orbit input is in planet card
        centerName = orbitInput.closest(".card").querySelector("#s_center").value;
    //return if current center is invalid
    if (!planets.has(centerName)) {
        orbitInput.blur();
        showMessageBox(`[center "${centerName}" does not exist, please modify center first]`);
        return;
    }
    event.preventDefault();
    //get click position (relative to browser viewport)
    let positionX, positionY;
    let positionValid = await new Promise((resolve) => {
        space.addEventListener("click", (event) => {
            positionX = event.clientX;
            positionY = event.clientY;
            resolve(true);
        }, { once: true })
    })
    if (!positionValid) {
        orbitInput.blur();
        return;
    }
    //get center position of orbit center
    let center = document.querySelector(`#${centerName}`);
    let rect = center.getBoundingClientRect();
    let centerX = rect.left + rect.width / 2;
    let centerY = rect.top + rect.height / 2;
    let orbitRadius = Math.hypot(positionX - centerX, positionY - centerY);
    orbitInput.blur();
    orbitInput.value = orbitRadius.toFixed(2);
    orbitInput.blur();
});

//select center planet directly or enter manually
document.addEventListener("focusin", async (event) => {
    if (focusUntrusted)
        return;
    if (event.target.id !== "center" && event.target.id !== "s_center")
        return;
    let centerInput = event.target; 
    doShowPlanetCard = false;
    doCloseTip = false; 
    showTipBox("[select orbit center in space OR enter center manually]");
    focusUntrusted = true;
    centerInput.focus(); 
    doCloseTip = true;
    focusUntrusted = false;
    event.preventDefault();
    //above's logic is the same as orbit input
    //get the planet clicked by user
    let centerName;
    let centerValid = await new Promise((resolve) => {
        space.addEventListener("click", (event) => {
            let target = event.target;
            if (target.closest("#space") === null || target.id === "starfield"
                || target.classList.contains("star")) {
                tipBox.close();
                showTipBox("[invalid position, try again]");
                //show message for 2s before closing and fulfilling promise
                setTimeout(() => { tipBox.close(); resolve(false); }, 2000);
            }
            else {
                centerName = target.id;
                resolve(true);
            }
        }, { once: true });
    });
    if (!centerValid) {
        centerInput.blur();
        return;
    }
    //set the input value and closing things
    centerInput.value = centerName;
    centerInput.blur();
    //set it back to true when finished selecting center
    doShowPlanetCard = true;
})

//set the width and height to space div's 
canvas.width = space.getBoundingClientRect().width;
canvas.height = space.getBoundingClientRect().height;
//set stroke style
ctx.strokeStyle = "lightblue";
//the width and height need to change if browser resizes
window.addEventListener("resize", () => {
    //resizing it completely destroyed the old canvas
    canvas.width = space.getBoundingClientRect().width;
    canvas.height = space.getBoundingClientRect().height;
    //so we need to set the stroke style once again
    ctx.strokeStyle = "lightblue";
})

//let the user draw the outline of the planet, acquire planet radius in the process
document.addEventListener("focusin", async (event) => {
    if (focusUntrusted)
        return;
    if (event.target.id !== "radius" && event.target.id !== "s_radius")
        return;
    let radiusInput = event.target; 
    doCloseTip = false; 
    showTipBox("[drag to draw planet outline in space OR enter planet radius manually]");
    focusUntrusted = true;
    radiusInput.focus(); 
    doCloseTip = true;
    focusUntrusted = false;
    event.preventDefault();
    //keep track of mouse position and draw a circle at some interval
    let startX, startY, endX, endY;
    //drag to draw circle part
    await new Promise(async (resolve) => {
        let startAcquired = await new Promise((resolve) => {
            space.addEventListener("mousedown", async (event) => {
                startX = event.clientX;
                startY = event.clientY;
                resolve(true);
            })
        })
        if (startAcquired) {
            let currX, currY;
            //we can't use arrow function since we need to remove the mousemove listener later
            function drawCircle(event) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                currX = event.clientX;
                currY = event.clientY;
                ctx.beginPath();
                let currRadius = Math.hypot(startX - currX, startY - currY) / 2
                ctx.arc((startX + currX) / 2, (startY + currY) / 2, currRadius, 0, 2 * Math.PI);
                ctx.stroke();
                //update radius input dynamically
                radiusInput.value = currRadius.toFixed(2);
            }
            //wait for mouseup event to occur
            let isFinished = await new Promise(async (resolve) => {
                //tracking current mouse position each 5ms, and draw out the circle
                space.addEventListener("mousemove", drawCircle);
                //only a mouseup event can resolve the is finished promise (stop drawing)
                space.addEventListener("mouseup", () => {
                    space.removeEventListener("mousemove", drawCircle);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    resolve(true);
                });
            });
            if (isFinished) {
                endX = currX;
                endY = currY;
                resolve(true);
            }
        }
    });
    //likely useless, since radius is updated with mousemove, but harmless anyway
    radiusInput.value = (Math.hypot(startX - endX, startY - endY) / 2).toFixed(2);
    tipBox.close();
});

//speed up and slow down
speedResetBtn.addEventListener("click", () => {
    document.getAnimations().forEach((animation) => {
        animationSpeed = animation.playbackRate = bgm.playbackRate = 1;
        speedLabel.textContent = `Speed: ×${animationSpeed.toFixed(2)}`;
    });
})

//increment speed by 0.1 when user click it once
speedUpBtn.addEventListener("click", () => {
    document.getAnimations().forEach((animation) => {
        if (animation.playbackRate >= 99.9) {
            showMessageBox("[maximum speed reached]");
            return;
        }
        animation.playbackRate += 0.1;
        animationSpeed = animation.playbackRate;
        speedLabel.textContent = `Speed: ×${animationSpeed.toFixed(2)}`;
    })
    bgm.playbackRate += 0.002;
});

slowDownBtn.addEventListener("click", () => {
    document.getAnimations().forEach((animation) => {
        if (animation.playbackRate <= 0.1) {
            showMessageBox("[minimum speed reached]");
            return;
        }
        animation.playbackRate -= 0.1;
        animationSpeed = animation.playbackRate;
        speedLabel.textContent = `Speed: ×${animationSpeed.toFixed(2)}`;
    });
    bgm.playbackRate -= 0.002;
});

//speed increase by 0.05 for every 10ms (+=5/1s) when speed up button is pressed down after 1s
speedUpBtn.addEventListener("pointerdown", () => {
    let isPointerup = false;
    let hasPointerleft = false;
    speedUpBtn.addEventListener("pointerup", () => { isPointerup = true; });
    speedUpBtn.addEventListener("pointerleave", () => { hasPointerleft = true; });
    let startTime = Date.now(); // pointerdown time
    //apply this every 100ms
    let intervalId = setInterval(() => {
        if (isPointerup || hasPointerleft) {
            clearInterval(intervalId);
            return;
        }
        //only start to increase speed when user holds it for more than 1s
        if (Date.now() - startTime > 1000) {
            document.getAnimations().forEach((animation) => {
                if (animation.playbackRate >= 99.9) {
                    showMessageBox("[maximum speed reached]");
                    clearInterval(intervalId);
                    return;
                }
                animation.playbackRate += 0.05;
                animationSpeed = animation.playbackRate;
                speedLabel.textContent = `Speed: ×${animationSpeed.toFixed(2)}`;
            });
            bgm.playbackRate += 0.001;
        }
    }, 10);
});

//mostly the same as speeding up, except this listener handles slowing down
slowDownBtn.addEventListener("pointerdown", () => {
    let isPointerup = false;
    let hasPointerleft = false;
    slowDownBtn.addEventListener("pointerup", () => { isPointerup = true; });
    slowDownBtn.addEventListener("pointerleave", () => { hasPointerleft = true; });
    let startTime = Date.now();
    let intervalId = setInterval(() => {
        if (isPointerup || hasPointerleft) {
            clearInterval(intervalId);
            return;
        }
        if (Date.now() - startTime > 1000) {
            document.getAnimations().forEach((animation) => {
                if (animation.playbackRate <= 0.1) {
                    showMessageBox("[minimum speed reached]");
                    clearInterval(intervalId);
                    return;
                }
                animation.playbackRate -= 0.05;
                animationSpeed = animation.playbackRate;
                speedLabel.textContent = `Speed: ×${animationSpeed.toFixed(2)}`;
            });
            bgm.playbackRate -= 0.001;
        }
    }, 10);
});

//pause and resume
stateBtn.addEventListener("click", () => {
    if (stateBtn.id === "pause") {
        pauseAllAnimations();
        stateBtn.id = "resume";
        stateBtn.textContent = "▶"
    }
    else {
        resumeAllAnimations();
        stateBtn.id = "pause";
        stateBtn.textContent = "❚❚";
    }
});

//setting button
settingBtn.addEventListener("click", async () => {
    let keyframe;
    let options = {
        //will be used in querybox later
        id: "ui-movement",
        duration: 800,
        iterations: 1
    };
    let close = false;
    //close setting
    if (ui.classList.contains("opened")) {
        close = true;
        keyframe = [
            { transform: "translateX(0rem)" }
        ];
        ui.classList.replace("opened", "closed");
    }
    //open setting
    else {
        keyframe = [
            { transform: "translateX(-320rem)" }
        ];
        ui.classList.replace("closed", "opened");
    }
    let animation = ui.animate(keyframe, options);
    animation.onfinish = () => { animation.commitStyles(); }
    //scroll card ui back to the top when completely closed
    if (ui.classList.contains("closed")) {
        //the check here isn't exactly necessary
        await animation.finished;
        setting.scrollTo({ top: 0 });
    }
});

//delete planet add an event listener on setting div, 
//because some delete buttons are dynamically created
setting.addEventListener("click", (event) => {
    if (event.target.id !== "deleteBtn")
        return;
    let card = event.target.closest("div");
    let cardName = card.id;
    let name = cardName.slice(0, -4); // delete last 4 letters (Card)
    //delete the current planet's children first
    let curr = document.querySelector(`#${name}`);
    let children = curr.querySelectorAll("div");
    children.forEach((child) => {
        let childName = child.id;
        child.remove(); // delete planet div
        planets.delete(childName); // delete from planet map
        let childCard = document.querySelector(`#${childName}Card`);
        childCard.remove(); // delete planet card
    })

    //apply the same steps to parent
    curr.remove();
    planets.delete(name);
    card.remove();
});

//delete all planets and reset the sun, reset the time and speed as well
resetAllBtn.addEventListener("click", async () => {
    //query user to confirm reset
    showQueryBox(`Are you sure to reset everything?\n[click "confirm" to proceed]`);
    let resetConfirmed = await new Promise((resolve) => {
        queryBox.addEventListener("click", (event) => {
            if (event.target.id === "confirm_query") resolve(true);
            if (event.target.id === "cancel_query") resolve(false);
        })
    });
    if (!resetConfirmed)
        return;
    //click every delete button in setting except sun
    let cards = setting.querySelectorAll(".card");
    cards.forEach((card) => {
        card.querySelector("#deleteBtn").click();
    });
    //reset planets count label
    planetLabel.textContent = "Planets: 1";
    //reset speed
    speedResetBtn.click();
    //reset timer
    timeResetBtn.click();
});

//edit planet
setting.addEventListener("click", (event) => {
    if (event.target.id !== "editBtn")
        return;
    let card = event.target.closest("div");
    let cardName = card.id;
    let name = cardName.slice(0, -4);
    let info = planets.get(name); // planets info object

    //select the input boxes
    let n_nameInput = card.querySelector("#s_name");
    let n_radiusInput = card.querySelector("#s_radius");
    let n_orbitInput = card.querySelector("#s_orbit");
    let n_colorInput = card.querySelector("#s_color");
    let n_periodInput = card.querySelector("#s_period");
    let n_centerInput = card.querySelector("#s_center");
    //acquire new inputs
    let n_name = n_nameInput.value.toLowerCase();
    let n_radius = n_radiusInput.value;
    let n_orbit = n_orbitInput.value;
    let n_color = n_colorInput.value;
    let n_period = n_periodInput.value;
    let n_center = n_centerInput.value;

    //no change
    if (name === n_name && JSON.stringify(Object.values(info)) ===
        JSON.stringify([n_radius, n_orbit, n_color, n_period, n_center])) {
        //clicked by user
        if (event.isTrusted) {
            showMessageBox(`[no changes made]`);
            return;
        }
    }

    //check for validity
    let error_msg = "";
    if (card.classList.contains("fixed_star")) {
        //we only need to check if the radius is valid if sun is to be modified
        if (n_radius <= 0) 
            error_msg = `[planet "${name}" radius cannot be negative]\n`
    }
    else
        error_msg = isValid(n_name, n_radius, n_orbit, n_period, n_center, false);
    //input is not valid
    if (error_msg.length !== 0) {
        //reset the input values to original ones
        n_nameInput.value = name;
        n_radiusInput.value = info.radius;
        n_orbitInput.value = info.orbit;
        n_colorInput.value = info.color;
        n_periodInput.value = info.period;
        n_centerInput.value = info.center;
        //show error messages
        if (event.isTrusted) 
            showMessageBox(error_msg);
        else
            get_error_msg = error_msg;
        return;
    }

    //go through the inputs one by one
    let planetDiv = document.querySelector(`#${name}`);
    //name
    if (n_name !== name) {
        //change div's title
        planetDiv.title = n_name;
        //change planet card id
        card.id = `${n_name}Card`;
        //change map's key
        planets.delete(name);
        planets.set(n_name, info);
        //change planet div's id
        planetDiv.id = n_name;
    }
    //radius
    if (n_radius !== info.radius) {
        //change planet div
        planetDiv.style.width = `${n_radius * 2}rem`;
        planetDiv.style.height = `${n_radius * 2}rem`;
        planetDiv.style.setProperty("--shadow", `${n_radius * 0.3}rem`);
        //change radius in map
        planets.get(n_name).radius = n_radius;
    }
    //orbit
    if (n_orbit !== info.orbit) {
        planetDiv.style.setProperty("--orbit", `${n_orbit}rem`);
        planets.get(n_name).orbit = n_orbit;
    }
    //color
    if (n_color !== info.color) {
        //planetDiv.style.backgroundColor = n_color;
        planetDiv.style.setProperty("--base-color", n_color);
        planets.get(n_name).color = n_color;
    }
    //period
    if (n_period !== info.period) {
        let animation = planetDiv.getAnimations()[0];
        animation.effect.updateTiming({ duration: n_period * 1000 });
        planets.get(n_name).period = n_period;
    }
    //center
    if (n_center !== info.center) {
        let centerDiv = document.querySelector(`#${n_center}`);
        centerDiv.appendChild(planetDiv);
        planets.get(n_name).center = n_center;
    }
    //changes done
    if (event.isTrusted)
        showMessageBox("[changes successfully applied]");
});

function showQueryBox(text) {
    queryMsg.textContent = text;
    queryBox.showModal();
    pauseAllAnimations();
    main.style.filter = "blur(8rem)"
}

queryBox.addEventListener("click", (event) => {
    let clickedBtn = event.target;
    if (event.target.matches("button")) {
        main.style.filter = "none";
        //resume card ui closing animation separately if in pause state
        if (stateBtn.id === "resume") 
            ui.getAnimations().find((animation) => animation.id === "ui-movement").play();
        //resume all animation if planet is running
        if (stateBtn.id === "pause")
            resumeAllAnimations();
    }
})

/**
 * @return return an object { isChanged: ..., cards: ... }
 * @return cards property is an array of selected planet cards
 */
function setting_has_changed() {
    let changedArr = [];
    let hasChanged = false;
    setting.querySelectorAll(".card").forEach((card) => {
        let name = card.id.slice(0, -4); // original name
        let n_name = card.querySelector("#s_name").value;
        let n_radius = card.querySelector("#s_radius").value;
        let n_orbit = card.querySelector("#s_orbit").value;
        let n_color = card.querySelector("#s_color").value;
        let n_period = card.querySelector("#s_period").value;
        let n_center = card.querySelector("#s_center").value;
        let info = planets.get(name);
        if (name !== n_name || info.radius !== n_radius ||
            info.orbit !== n_orbit || info.color !== n_color ||
            info.period !== n_period || info.center !== n_center) {
            hasChanged = true;
            changedArr.push(card);
        }
    });
    if (hasChanged)
        return { isChanged: true, cards: changedArr };
    else
        return { isChanged: false, cards: changedArr };
}

/**
 * @brief restore the changes done (not applied change, just input box change)
 * @param card a selected planet card
 */
function restore_change(card) {
    let name = card.id.slice(0, -4);
    let info = planets.get(name); // planet info object
    card.querySelector("#s_name").value = name;
    card.querySelector("#s_radius").value = info.radius;
    card.querySelector("#s_orbit").value = info.orbit;
    card.querySelector("#s_color").value = info.color;
    card.querySelector("#s_period").value = info.period;
    card.querySelector("#s_center").value = info.center;
}

//when setting is closed, query user whether change needs to be applied
//reverse change if user does not consent to it
settingBtn.addEventListener("click", async () => {
    //do nothing when opening the ui
    if (ui.classList.contains("opened"))
        return;

    let planetCards = setting_has_changed();
    if (!planetCards.isChanged)
        return; // nothing is remained to be changed when closing
    else {
        showQueryBox("Apply changes?");
        let apply = await new Promise((resolve) => {
            confirmQuery.addEventListener("click", () => { resolve(true); });
            cancelQuery.addEventListener("click", () => { resolve(false); });
        });
        //do not apply
        if (!apply) {
            for (let card of planetCards.cards)
                restore_change(card);
        }
        //apply change
        else {
            for (let card of planetCards.cards)
                //click edit button
                card.querySelector("#editBtn").click();
            if (get_error_msg.length !== 0) {
                showMessageBox(get_error_msg);
                get_error_msg = "";
            }
        }
    }
});

//breakdown the time into d, h, m, s, ms (they are all strings with leading zeros)
function breakDownTime(total) {
    let days = Math.floor(total / 86_400_000); // 24 * 60 * 60 * 1000
    let hours = Math.floor((total % 86_400_000) / 3_600_000); // 60 * 60 * 1000
    let minutes = Math.floor((total % 3_600_000) / 60_000); // 60 * 1000
    let seconds = Math.floor((total % 60_000) / 1_000); // 1000
    let milliseconds = Math.floor(total % 1_000);
    return {
        //add some leading 0s
        d: String(days).padStart(2, "0"),
        h: String(hours).padStart(2, "0"),
        m: String(minutes).padStart(2, "0"),
        s: String(seconds).padStart(2, "0"),
        ms: String(milliseconds).padStart(3, "0")
    };
}

//reset timer
timeResetBtn.addEventListener("click", () => {
    totalTime = 0;
    prevTime = performance.now();
    timeLabel.textContent = "Timer: 00d 00h 00m 00s 000ms";
});

//as long as planets are running, increment totalTime according to speed
setInterval(() => {
    let currTime = performance.now();
    let timePassed = currTime - prevTime;
    prevTime = currTime; // update last time
    let isRunning;
    //when queryBox and msgBox is opened, animation also stops
    if (stateBtn.id === "pause" && !queryBox.open && !msgBox.open)
        isRunning = true;
    else
        isRunning = false;
    if (isRunning) {
        totalTime += timePassed * animationSpeed;
        let curr = breakDownTime(totalTime);
        timeLabel.textContent =
            `Timer: ${curr.d}d ${curr.h}h ${curr.m}m ${curr.s}s ${curr.ms}ms`;
    }
}, 10);