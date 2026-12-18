// Ember Duel entry point: input (mouse and keyboard), the render loop,
// card-play feedback, and deterministic showcase states for screenshots.

import { newDuel, playCard, endTurn } from "./duel.js";
import { ELEMENTS, CARD_LIBRARY } from "./cards.js";
import { drawScene, handCardRect, END_TURN_RECT, START_RECT, AGAIN_RECT, VIEW_W, VIEW_H } from "./render.js";
import {
  burst, emberRain, floatText, shake, toggleMute,
  soundCardSnap, soundCounter, soundWyrmHit, soundShield, soundHeal,
  soundWinFlourish, soundLoss,
} from "./fx.js";

const canvas = document.getElementById("duel-canvas");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261218;

let state = newDuel(seed);
const ui = { hoverIndex: -1, hoverEnd: false, hoverStart: false, hoverAgain: false, dealtAt: performance.now() };

function cardById(id) {
  return { ...CARD_LIBRARY.find((c) => c.id === id), uid: id + "-showcase" };
}

// Showcase states pose the real game mid-duel for the maker's screenshots:
// the same renderer, rules and cards a player sees, at a dramatic moment.
function poseShowcase(kind) {
  state.showcase = true;
  state.screen = "duel";
  state.turn = 4;
  state.knightHp = 18;
  state.wyrmHp = 31;
  state.ember = 1;
  state.block = 8;
  state.chainElement = "flame";
  state.chainCount = 3;
  state.bestChain = 3;
  state.damageDealt = 44;
  state.countersLanded = 2;
  state.intent = { name: "Flame Breath", element: "flame", power: 8, charged: false, counter: "tide" };
  state.wyrmHand = [
    { name: "Flame Breath", element: "flame", power: 8 },
    { name: "Tail Slam", element: "stone", power: 9 },
    { name: "Steam Jet", element: "tide", power: 7 },
    { name: "Wing Buffet", element: "gale", power: 6 },
  ];
  state.hand = ["tide-spear", "mist-veil", "ember-slash", "granite-wall", "deluge"].map(cardById);
  state.playedCard = { card: cardById("magma-lance"), at: performance.now() - 420 };
  state.banner = { text: "FLAME CHAIN x3  +4", element: "flame", until: performance.now() + 60000 };
  state.log = "COUNTER SHIELD up: Mist Veil negates Flame Breath. Chain FLAME for +2 a card!";
  ui.dealtAt = performance.now() - 4000;
  if (kind === "win") {
    state.screen = "win";
    state.wyrmHp = 0;
    state.knightHp = 14;
    state.turn = 7;
    state.damageDealt = 71;
    state.countersLanded = 4;
    emberRain(VIEW_W, VIEW_H);
  }
  if (kind === "loss") {
    state.screen = "loss";
    state.knightHp = 0;
    state.wyrmHp = 11;
    state.turn = 6;
    state.damageDealt = 58;
    state.countersLanded = 2;
  }
}

const shot = params.get("shot");
if (shot) document.body.classList.add("showcase");
if (shot === "cover" || shot === "win" || shot === "loss") poseShowcase(shot);
if (shot === "title") state.screen = "title";

function startDuel() {
  const keepSeed = Math.floor(Math.random() * 1e9);
  state = newDuel(keepSeed);
  state.screen = "duel";
  ui.dealtAt = performance.now();
  soundCardSnap();
}

function playFromHand(index) {
  const before = state.screen;
  const event = playCard(state, index);
  if (!event) return;
  const el = ELEMENTS[event.card.element];
  soundCardSnap();
  burst(800, 400, el.color, event.counter ? 70 : 38, event.counter ? 380 : 280);
  if (event.kind === "attack") {
    floatText(800, 300, (event.counter ? "COUNTER -" : "-") + event.amount, event.counter ? "#ffe23a" : "#ffffff", event.counter ? 58 : 48);
    shake(event.counter ? 14 : 8, 300);
    soundWyrmHit();
    if (event.counter) soundCounter();
  } else if (event.kind === "shield") {
    floatText(800, 320, "BLOCK " + event.amount, "#7ee0ff", 44);
    soundShield();
    if (event.counter) soundCounter();
  } else if (event.kind === "heal") {
    floatText(346, 420, "+" + event.amount + " HP", "#7ee08a", 44);
    soundHeal();
  } else {
    floatText(800, 320, "DRAW " + event.amount, "#ffe9b8", 40);
    ui.dealtAt = performance.now() - 200;
  }
  if (state.screen === "win" && before === "duel") {
    emberRain(VIEW_W, VIEW_H);
    soundWinFlourish();
  }
}

function finishTurn() {
  const event = endTurn(state);
  if (!event) return;
  const el = ELEMENTS[event.intent.element];
  burst(346, 460, el.color, 46, 320);
  if (event.through > 0) {
    floatText(346, 400, "-" + event.through + " HP", "#ff7a5c", 52);
    shake(12, 340);
    soundWyrmHit();
  } else {
    floatText(346, 400, "BLOCKED!", "#7ee0ff", 46);
    soundShield();
  }
  ui.dealtAt = performance.now();
  if (state.screen === "loss") soundLoss();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

canvas.addEventListener("mousemove", (event) => {
  const point = canvasPoint(event);
  ui.hoverIndex = -1;
  if (state.screen === "duel") {
    state.hand.forEach((card, i) => {
      if (inside(point, handCardRect(i, state.hand.length))) ui.hoverIndex = i;
    });
  }
  ui.hoverEnd = inside(point, END_TURN_RECT);
  ui.hoverStart = inside(point, START_RECT);
  ui.hoverAgain = inside(point, AGAIN_RECT);
});

canvas.addEventListener("click", (event) => {
  const point = canvasPoint(event);
  if (state.screen === "title" && inside(point, START_RECT)) startDuel();
  else if ((state.screen === "win" || state.screen === "loss") && inside(point, AGAIN_RECT)) startDuel();
  else if (state.screen === "duel") {
    if (inside(point, END_TURN_RECT)) finishTurn();
    else {
      const index = state.hand.findIndex((card, i) => inside(point, handCardRect(i, state.hand.length)));
      if (index >= 0) playFromHand(index);
    }
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "m" || event.key === "M") { toggleMute(); return; }
  if (state.screen === "title" && (event.key === "Enter" || event.key === " ")) startDuel();
  else if ((state.screen === "win" || state.screen === "loss") && event.key === "Enter") startDuel();
  else if (state.screen === "duel") {
    if (event.key === " " || event.key === "Enter") { event.preventDefault(); finishTurn(); }
    const index = Number(event.key) - 1;
    if (index >= 0 && index < state.hand.length) playFromHand(index);
  }
});

function frame(now) {
  drawScene(ctx, state, ui, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for the maker's own playtests in the browser console.
window.emberDuel = { get state() { return state; }, playFromHand, finishTurn, startDuel };
