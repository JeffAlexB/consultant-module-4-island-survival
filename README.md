# Island Survival – Vanilla JS

---

## Description
Island Survival is a lightweight survival-themed browser game built entirely with vanilla JavaScript, HTML, 
and TailwindCSS. The project was developed as a weekly learning exercise with a specific focus on mastering 
core JavaScript fundamentals, such as DOM manipulation, event handling, and state management. But without 
relying on front-end frameworks or libraries for support.

The game emphasizes simplicity, 'replayability', and code readability, while also serving as a sandbox to 
experiment with features such as crafting, resource management, win/lose conditions, and persistent high scores.

The application is built using:
 - JavaScript (ES6)
 - HTML5 
 - TailwindCSS for styling 
 - LocalStorage API for score and name persistence

<i>This demo fetches tool metadata/images from a public mock API. If the service is unavailable, the tools panel may not load.”</i>

---

## Features
 - Core Gameplay Loop 
   - Gather resources (food, vines, stone, wood)
   - Hunt for food and rare items (fangs)
   - Rest to restore energy at the cost of food 
   - Craft tools and a boat to escape
 - Win / Lose Conditions 
   - Win by crafting a boat and sailing away 
   - Lose if too weak to gather or rest
 - Player Customization 
   - Enter and persist your survivor name 
   - Secret “name-based” win conditions (easter eggs!)
 - Scoring System 
   - Tracks number of actions survived 
   - Saves best score in localStorage 
   - Displays previous and current bests with a “🎉 New Record” badge
 - UI/UX Features 
   - Survivor energy bar with accessible progressbar role 
   - Dynamic resource display with emoji icons 
   - Toast message system for feedback 
   - End screen overlay with scores and restart option
---

## Getting Started
Prerequisites:
 - A modern browser (Chrome, Firefox, Safari, Edge)
 - Internet connection (to fetch tool data from the mock API)

> No Java, Gradle, or Spring required. This project is plain HTML/CSS/vanilla JS.
> TailwindCSS is pulled via CDN. The game uses `localStorage` for saving your name and best scores.

Installation:
1. Clone the repository:
    ````
    git clone <repo-url>
    cd island-survival-game
    ````
2. Open index.html in your browser.
3. Start playing:
- **Gather** / **Hunt** to collect resources
- **Rest** to refill energy (consumes food)
- **Craft** tools to increase efficiency
- **Sail Away** once the **Boat** is crafted and you have enough energy
4. Notes: 
 - The game fetches tool data/images from a hosted API; you’ll need an internet connection for that content to load. 
 - Scores and survivor names are saved via localStorage. Clearing site data will reset them.

---

### Game Rules (baseline)
- **Starting Inventory**: wood 20 · vines 10 · stone 20 · food 30 · energy 70
- **Gather**: -10 energy → +1–10 wood, +1–10 vines, +1–10 food, +1–5 stone
- **Hunt**: -20 energy → +1–20 food
- **Rest**: -10 food → +1–20 energy
- **Sail Away**: -40 energy, requires **Boat** (100 wood, 50 vines, 50 food)

*(You can tweak numbers in `state.js` for balancing.)*

---

## Gameplay Preview
 - Actions this run: counts turns taken 
 - Best actions survived: persists across sessions 
 - Survivor name: customizable and saved locally 
 - Rare items: `fangs 🦴` and `obsidian 🌑` discovered randomly while hunting/gathering
---

## Project Structure 
```
/island-survival-game
    ├── index.html       -> Main HTML entry point
    ├── main.js          -> Core game logic and DOM rendering
    ├── src/
    │   └── input.css    -> TailwindCSS input stylesheet
    └── README.md        -> Project documentation
```
---

## Future Ideas & Expansion Ideas
### Core Improvements (`want's`)
- **Day/Night Cycle**
  - Implementation: time-based turns
  - Effect: reduced visibility at night, higher hunting risk

- **Weather Events**
  - Rain → boosts food/vines, reduces fire effectiveness
  - Heatwave → energy loss faster
  - This would potentially be a 'stretch' goal, since it requires random events engine and could be rather difficult.

### Extended Features (`would be fun`)
- **Achievements**
  - Examples: "Craft Master", "One with Nature"
    - Maybe get special resources and unlock 'hidden' crafts/crafting for the island?
    - Maybe unlock special / 'hidden' actions?
  - Tracking via localStorage
- **Multiple Endings**
  - Escape by boat (current)
  - Signal fire rescue
  - Hidden "secret" win conditions?

### Stretch Goals (`maybe's?`)
- Multiplayer leaderboard
  - requires hosting and more datalogging/comparison handling?
- Procedural map with limited exploration
  - text based?
- Companion AI survivor? 

---

## Contributors
 - [Alexander Burkey](https://github.com/jeffalexb)
---

