# Orbit Simulator Guide

**Orbit Simulator** is a small browser toy with many features, it contains:

- **Welcome Page:** manage all the planet systems, they will be permanently saved  in your browser
- **Planets Page:** unleash your imagination to create a planet system

--------------

## Welcome Page

- **New Game** 
  - name your planet system and get started right away
- **Load Game** 
  - load, edit and delete a planet system straight away
  - **deleted:** all recently deleted planet systems, you can restore it during current session
  - **JSON load** 
    - generate as many planet systems as you like with specified JSON format 
    - you can manually write it, select JSON from your folder or just drag and drop it, a detailed error check will guide you through it 
    - try it out by dragging the provided `systems_test.json` inside
- **Setting**
  - change the volume of background music and sound effect
- **Reset**
  - when you feel like starting from scratch again, click it to reset everything

---------------------

## Game Page

below will cover all the features of this orbit simulator

### Creating Planets

- **name**
  - enter your new planet name, its case insensitive but cannot be duplicate
- **radius**
  - enter your planet radius manually
  - or you can drag to draw your planet outline in space, faster and more precise
- **orbit**
  - enter orbit radius manually
  - or if you finished entering orbit center, if it is valid, you can select a point in space and the orbit radius relative to that center will appear immediately
- **color**
  - easily select your planet color
- **period**
  - enter your orbit period, it will determine the seconds to finish a single orbit
- **center**
  - enter the orbit center manually, also case insensitive
  - or click on a planet in space to select it directly

### Planet Cards

- click `☰` to open the planet cards, it contains detailed information of each planets
- easily modify the 6 properties of each planet as shown above, you can also delete them
- click on a planet in space and the planet card will automatically open and scroll into view

### Utilities

- **top right section**
  - click `❚❚` to pause the simulation and `▶` to resume
  - click `▶▶` to speed up `×0.1`, or hold it to speed up `×5` per second, the speed can be slowed down to `×0.1` or sped up to `×99.9`
  - click `◀◀` to slow down, same as speeding up
- **top left section**
  - click `🏠︎` to go back to home page
  - click `📥︎` to save your planet system permanently in your browser
  - click `🔇︎` to unmute and `🔊︎` to mute the music
  - the information tab here shows the planets count, current speed and the elapsed time, all of them can be reseted 

--------------

### Hope you enjoy the simulation :)
