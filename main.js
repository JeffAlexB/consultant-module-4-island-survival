
const state = {
    inventory: { wood: 20, vines: 10, stone: 20, food: 30, energy: 70},
    effects: {doubleWood: false, quadWood: false, doubleHunt: false, quadHunt: false},
    craftedItems: new Set(),
    rareItems: { obsidian: 0, fang: 0},
    toolsById: new Map(),
    selectedToolId: null,
    lastMessage: '',
    win: false,
    lose: false,
    actionsCount: 0
};

const $ = (id) => document.getElementById(id);
const ui = {
    // inventory counter
    food: document.getElementById('food-count'),
    vines: document.getElementById('vines-count'),
    stone: document.getElementById('stone-count'),
    wood: document.getElementById('wood-count'),
    energyBar: document.getElementById('energy-bar'),
    // actions
    btnGather: document.getElementById('btn-gather'),
    btnHunt: document.getElementById('btn-hunt'),
    btnRest: document.getElementById('btn-rest'),
    btnSail: document.getElementById('btn-sail'),
    // tools inventory
    toolsEmpty: document.getElementById('tools-empty'),
    toolsList: document.getElementById('tools-list'),
    // message toast area
    message: document.getElementById('msg'),
    // crafting gameplay
    toolSelect: document.getElementById('tool-select'),
    craftBtn: document.getElementById('craft-btn'),
    craftError: document.getElementById('craft-error'),
};

ui.gameOver = document.getElementById('game-over');
ui.gameOverMsg = document.getElementById('game-over-message');
ui.btnRestart = document.getElementById('btn-restart');
ui.scoreActions = document.getElementById('score-actions');
ui.scoreBest = document.getElementById('score-best');
ui.toolDetailEmpty = document.getElementById('tool-detail-empty');
ui.toolDetailWrap  = ui.toolDetailEmpty?.nextElementSibling;
ui.toolImage = document.getElementById('tool-image');
ui.toolTitle = document.getElementById('tool-title');
ui.toolDesc = document.querySelector('#tool-desc p');
ui.toolReqs  = document.getElementById('tool-reqs');
ui.obsidianRow = document.getElementById('rare-obsidian-row');
ui.fangRow = document.getElementById('rare-fang-row');
ui.obsidian = document.getElementById('obsidian-count');
ui.fang = document.getElementById('fang-count');

function render() {
    renderInventory()
    renderEnergy()
    renderRareItems()
    renderCraftedTools()
    renderSailButton()
    renderMessage()
    renderCraftButtonState();
}

function renderInventory(){
    if (ui.food) ui.food.textContent = state.inventory.food;
    if (ui.vines) ui.vines.textContent = state.inventory.vines;
    if (ui.stone) ui.stone.textContent = state.inventory.stone;
    if (ui.wood) ui.wood.textContent = state.inventory.wood;
}

function renderEnergy(){
    const energyDisplay = rangeChecker(state.inventory.energy, 0, 100);
    if (ui.energyBar) {
        ui.energyBar.style.width = `${energyDisplay}%`;
        const progress = ui.energyBar.parentElement;
        if(progress && progress.hasAttribute(`role`)){
            progress.setAttribute('aria-valuenow', String(energyDisplay));
        }
    }
}

function findToolByTitle(title){
    for (const tool of state.toolsById.values()) {
        if (tool.title === title) {
            return tool;
        }
    }
    return null;
}

function renderCraftedTools(){
    if (!ui.toolsList || !ui.toolsEmpty){
        return;
    }
    // clears current list
    ui.toolsList.innerHTML = '';
    if (state.craftedItems.size === 0) {
        ui.toolsEmpty.classList.remove('hidden');
        return;
    }
    ui.toolsEmpty.classList.add('hidden');

    for (const name of state.craftedItems) {
        const tool = findToolByTitle(name);
        const toolImg = getToolImage(tool);

        const list = document.createElement('li');
        list.className = 'flex items-center gap-2 p-2 bg-lime-900/40 rounded-md';

        let icon;
        if (toolImg) {
            const image = document.createElement('img');
            image.src = (tool?.['img-url'] || '').replace(/\.jpe?g$/i, '.png'); // <-- generic fix

            image.alt = name;
            image.className = 'w-8 h-8 object-contain rounded [image-rendering:pixelated]';
            icon = image;
        } else {
            const span = document.createElement('span');
            span.textContent = /axe/i.test(name) ? '🪓' :
                /spear/i.test(name) ? '🗡️' :
                    /boat/i.test(name) ? '⛵️' : '🧰';
            span.setAttribute('aria-hidden', 'true');
            icon = span;
        }

        const label = document.createElement('span');
        label.className = 'font-medium';
        label.textContent = name;
        list.append(icon, label);
        ui.toolsList.appendChild(list);
    }
}

function renderSailButton(){
    if (!ui.btnSail){
        return;
    }
    const sailAway = state.craftedItems.has('Boat') && state.inventory.energy >= 40;
    ui.btnSail.disabled = !sailAway;
}

function renderMessage() {
    if (!ui.message) {
        return;
    }
    if (state.lastMessage) {
        ui.message.textContent = state.lastMessage;
        ui.message.classList.remove('hidden');

        clearTimeout(renderMessage.timeoutId);
        renderMessage.timeoutId = setTimeout(() => {
            ui.message.classList.add('hidden');
        }, 2000);
    }
}

const rangeChecker = (count, low, high) => Math.max(low, Math.min(high, count));
const randomRoll = (low, high) => Math.floor(Math.random() * (high - low + 1)) + low;

function doActions(actionFn, ...args){
    const before = {...state.inventory};
    actionFn(state, ...args);
    checkLossCondition(state);

    const after = state.inventory;
    console.log(`${actionFn.name}: energy: ${before.energy} then -> ${after.energy}`);
    debugSummary();
}

function debugSummary(){
    console.log(state.inventory.energy);
    console.log({
        effects: state.effects,
        craftedItems: [...state.craftedItems],
        rare: state.rareItems,
        lastMessage: state.lastMessage,
        win: state.win,
        lose: state.lose,
        actionsCount: state.actionsCount
    });
}

function checkLossCondition(state){
    const cannotGather = state.inventory.energy < 10;
    const cannotRest = state.inventory.food < 10;
    if (!state.win && !state.lose && cannotGather && cannotRest) {
        state.lastMessage = "You have perished, the island has claimed another life! ☠️";
        showGameOver(state.lastMessage);
    }
}

function actionGather(state){
    const energyCost = 10;
    if (!spendEnergy(state, energyCost)) {
        state.lastMessage = 'You are too tired to gather now...';
        return;
    }
    // base roll for resources
    let wood = randomRoll(1,10);
    let vines = randomRoll(1,10);
    let food = randomRoll(1,10);
    let stone = randomRoll(1,5);
    // resource multiplier checks
    if (state.effects.doubleWood){
        wood *= 2;
    }
    if (state.effects.quadWood){
        wood *= 4;
    }
    // saves resource state
    state.inventory.wood += wood;
    state.inventory.vines += vines;
    state.inventory.food += food;
    state.inventory.stone += stone;
    // gathering 'rare' materials
    if (Math.random() < 0.10) {
        awardRare('obsidian', '🌑', 'Obsidian', 1);
    }

    state.actionsCount++;
    state.lastMessage = `You gathered: 🍖+${food}, 🪵+${wood}, 🥥+${vines}, 🪨+${stone}!`;
}

function actionHunt(state){
    const energyCost = 20;
    if (!spendEnergy(state, energyCost)) {
        state.lastMessage = 'You are too tired to hunt now...';
        return;
    }
    // base roll for resources
    let food = randomRoll(1,20);
    // resource multiplier check
    if (state.effects.doubleHunt){
        food *= 2;
    }
    if (state.effects.quadHunt){
        food *= 4;
    }
    // save resource state
    state.inventory.food += food;
    // gather 'rare' materials
    if (Math.random() < 0.10) {
        awardRare('fang', '🦴', 'Fang', 1);
    }

    state.actionsCount++;
    state.lastMessage = `You hunted 🍖 + ${food}!`;
}

function actionRest(state){
    const foodCost = 10;
    if (state.inventory.food < foodCost) {
        state.lastMessage = "You don't have enough food to rest...";
        return;
    }

    state.inventory.food -= foodCost;
    // resource roll
    let gained = randomRoll(1,20);
    // helper function to calculate energy 'state'
    gainEnergy(state, gained);

    state.actionsCount++;
    state.lastMessage = `You rested and regained 💪+${gained} energy!`;
}

function actionSail(state){
    const energyCost = 40;
    if (!state.craftedItems.has('Boat')){
        state.lastMessage = 'You need to craft a Boat first, to sail away...';
        return;
    }
    if (!spendEnergy(state, energyCost)) {
        state.lastMessage = 'You are too tired to sail away...';
        return;
    }

    state.win = true;
    state.actionsCount++;
    state.lastMessage = 'You have escaped the island! 🏝️';
}

function spendEnergy(state, cost){
    if (state.inventory.energy < cost) {
        return false;

    }
    state.inventory.energy -= cost;
    return true;
}

function gainEnergy(state, gained){
    state.inventory.energy = rangeChecker(state.inventory.energy + gained, 0, 100);
}

const best = 'survived_best_actions'

function getBestActions(){
    const turns = Number(localStorage.getItem(best));
    return Number.isFinite(turns) ? turns : 0;
}

function updateBestActions(currentScore){
    const best = getBestActions();
    if (currentScore < best) {
        localStorage.setItem(best, String(currentScore));
        return currentScore;
    }
    return best;
}

const APIFetch = 'https://island-survival-kit-builder.onrender.com/tools';

function normalization(resource){
    let source = resource.trim().toLowerCase();

    source = source.replace(/^rare\s+/, '');   // "rare fang" -> "fang"
    source = source.replace(/^(a|an)\s+/, ''); // "an obsidian" -> "obsidian"

    if (source.startsWith('vine')){
        return 'vines';
    }
    if (source.startsWith('wood')){
        return 'wood';
    }
    if (source.startsWith('stone')){
        return 'stone';
    }
    if (source.startsWith('food')){
        return 'food';
    }
    if (source.startsWith('obsid')){
        return 'obsidian';
    }
    if (source.startsWith('fang')){
        return 'fang';
    }
    return source;
}

function parseRequirements(requirements){
    const [qtyStr, ...rest] = requirements.split(' ');
    const quantity = parseInt(qtyStr, 10) || 0;
    const key = normalization(rest.join(' '));
    return { key, quantity };
}

function canCraft(tool){
    if (!tool?.requirements) {
        return true;
    }
    return tool.requirements.every( requirement => {
        const { key, quantity } = parseRequirements(requirement);
        const pool = key in state.inventory ? state.inventory[key] : state.rareItems[key];
        return (pool || 0 ) >= quantity;
     });
}

function appliesEffect(effect) {
    if (!effect) {
        return;
    }
    if (/double.*wood/i.test(effect)){
        state.effects.doubleWood = true;
    }
    if (/quad.*wood/i.test(effect)){
        state.effects.quadWood = true;
    }
    if (/double.*food|double.*hunt/i.test(effect)){
        state.effects.doubleHunt = true;
    }
    if (/quad.*food|quad.*hunt/i.test(effect)){
        state.effects.quadHunt = true;
    }
    if (/boat/i.test(effect)) {
        state.craftedItems.add('Boat');
    }
}

async function loadTools(){
    try {
        const response = await fetch(APIFetch);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        // expects an array of tool objects from the API
        const tools = await response.json();

        // lookups and saves tool id & title
        state.toolsById.clear();
        tools.forEach(tool => {
            const id = tool.id ?? tool.title;
            state.toolsById.set(String(id), tool);
            // adds to the <select> list
            const option = document.createElement("option");
            option.value = String(id);
            option.textContent = tool.title;
            ui.toolSelect.appendChild(option);
        });
        state.lastMessage = `Loaded ${tools.length} tools.`;
        renderMessage();
    } catch (error) {
        state.lastMessage = 'Failed to load tools, please try again later.'
        renderMessage();
        console.error(error);
    }
}

function getToolImage(tool){
    return tool?.['img-url'] || tool?.image || tool?.img || '';
}

function showToolDetails(tool){
    if(!tool){
        return;
    }
    // hides the empty state, and shows tool details
    ui.toolDetailEmpty?.classList.add('hidden');
    ui.toolDetailWrap?.classList.remove('hidden');
    // actual tool API content
    if (ui.toolImage) ui.toolImage.src = (tool['img-url'] || '').replace(/\.jpe?g$/i, '.png');
    if (ui.toolTitle) ui.toolTitle.textContent = tool.title || 'Item';
    if (ui.toolDesc)  ui.toolDesc.textContent  = tool.description || '';

    if (ui.toolReqs) {
        ui.toolReqs.innerHTML = '';
        (tool.requirements || []).forEach(requirement => {
            const li = document.createElement('li');
            li.textContent = requirement;
            ui.toolReqs.appendChild(li);
        });
    }
    renderCraftButtonState();
}

ui.toolSelect?.addEventListener('change', (event) => {
    const id = String(event.target.value);
    const tool = state.toolsById.get(id);
    state.selectedToolId = id || null;   // <-- correct field name
    showToolDetails(tool);
});

function renderCraftButtonState(){
    if(!ui.craftBtn){
        return;
    }
    const tool = state.toolsById.get(String(state.selectedToolId));
    const can = !tool || !canCraft(tool);
    // pseudo-'soft disable' so the button is clickable but doesn't work - #TODO: needs testing
    ui.craftBtn.setAttribute('aria-disabled', String(!can));
    ui.craftBtn.classList.toggle('opacity-60', !(can));

    if (!tool) {
        renderCraftError('');
    } else if (!can) {
        renderCraftError('Not enough resources to craft that!');
    } else {
        renderCraftError('');
    }

}

function craftSelected(){
    const id = String(state.selectedToolId);
    const tool = state.toolsById.get(id);

    if (!tool) {
        renderCraftError('You need to pick something to craft first...');
        state.lastMessage = 'Pick something to craft first.';
        renderMessage();
        return;
    }
    if (!canCraft(tool)) {
        renderCraftError('Not enough resources to craft that!');
        state.lastMessage = 'Not enough resources to craft that.';
        renderMessage();
        return;
    }
    // deduces required materials from inventory
    (tool.requirements || []).forEach(requirement => {
        const { key, quantity } = parseRequirements(requirement);
        if (key in state.inventory) {
            state.inventory[key] -= quantity;
        } else if (key in state.rareItems) {
            state.rareItems[key] -= quantity;
        }
    })
    // add to crafted set
    state.craftedItems.add(tool.title);
    appliesEffect(tool.effect);
    // gameplay loop
    state.actionsCount++;
    state.lastMessage = `You crafted ${tool.title}!`;
    renderInventory();
    renderCraftedTools();
    renderSailButton();
    renderCraftButtonState();
    renderMessage();
    renderCraftError('')
}

function renderRareItems(){
    const hasObsidian = (state.rareItems.obsidian || 0) > 0;
    const hasFang = (state.rareItems.fang || 0) > 0;
    if (ui.obsidianRow) {
        ui.obsidianRow.classList.toggle('hidden', !hasObsidian);
    }
    if (ui.fangRow) {
        ui.fangRow.classList.toggle('hidden', !hasFang);
    }
    if (ui.obsidian){
        ui.obsidian.textContent = state.rareItems.obsidian || 0;
    }
    if (ui.fang){
        ui.fang.textContent = state.rareItems.fang || 0;
    }
}

function awardRare(key, emoji, label, amount=1){
    state.rareItems[key] = (state.rareItems[key] || 0) + amount;
    const rareItemMessage = `Rare find: ${label}! ${emoji}`;
    state.lastMessage = state.lastMessage
        ? `${state.lastMessage}  •  ${rareItemMessage}`
        : rareItemMessage;
}

function renderCraftError(message = '') {
    if (!ui.craftError) {
        return;
    }
    if (message) {
        ui.craftError.textContent = message;
        ui.craftError.classList.remove('hidden');
    } else {
        ui.craftError.textContent = '';
        ui.craftError.classList.add('hidden');
    }
}

function showGameOver(message){
    state.lose = true;
    state.lastMessage = message || 'You have perished, the island has claimed another life! ☠️';
    // disable to ensure no 'cheating' or 'hacking' of the gameplay loop.
    ui.btnGather && (ui.btnGather.disabled = true);
    ui.btnHunt   && (ui.btnHunt.disabled   = true);
    ui.btnRest   && (ui.btnRest.disabled   = true);
    ui.btnSail   && (ui.btnSail.disabled   = true);

    if (ui.scoreActions) ui.scoreActions.textContent = String(state.actionsCount);
    const best = updateBestActions(state.actionsCount);
    if (ui.scoreBest) ui.scoreBest.textContent = String(best);
    // Show overlay + set the text
    if (ui.gameOver) {
        if (ui.gameOverMsg) ui.gameOverMsg.textContent = state.lastMessage;
        ui.gameOver.classList.remove('hidden'); }
}

if (ui.btnRestart) {
    ui.btnRestart.addEventListener('click', () => {
        window.location.reload();
        // alternative - reset state and render() #TODO needs testing
        // resetState(); render();
    });
}

// dev debug for 'rares'
function forceRareObs() { awardRare('obsidian', '🌑', 'Obsidian', 1); render(); }
function forceRareFang() { awardRare('fang', '🦴', 'Fang', 1); render(); }

ui.btnGather?.addEventListener('click', () => { doActions(actionGather); render(); });
ui.btnHunt?.addEventListener('click', () => { doActions(actionHunt); render(); });
ui.btnRest?.addEventListener('click', () => { doActions(actionRest); render(); });
ui.btnSail?.addEventListener('click', () => { doActions(actionSail); render(); });
ui.craftBtn?.addEventListener('click', () => { doActions(craftSelected); render(); });

document.addEventListener('DOMContentLoaded', () => {
    render();
    loadTools();
});

forceRareFang()
forceRareObs()
