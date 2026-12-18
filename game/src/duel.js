// Ember Duel rules engine: turns, ember energy, element chains, the wyrm's
// telegraphed intent that the knight reads and counters, win and loss.

import { ELEMENTS, COUNTER_OF, elementBeats, buildKnightDeck, WYRM_CARDS } from "./cards.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const KNIGHT_MAX_HP = 30;
export const WYRM_MAX_HP = 64;
export const HAND_SIZE = 5;
export const EMBER_PER_TURN = 3;

export function newDuel(seed) {
  const rng = makeRng(seed);
  const state = {
    rng,
    screen: "title",
    turn: 1,
    knightHp: KNIGHT_MAX_HP,
    wyrmHp: WYRM_MAX_HP,
    ember: EMBER_PER_TURN,
    block: 0,
    deck: buildKnightDeck((d) => shuffled(d, rng)),
    discard: [],
    hand: [],
    wyrmHand: [],
    intent: null,
    chainElement: null,
    chainCount: 0,
    bestChain: 0,
    damageDealt: 0,
    countersLanded: 0,
    log: "The wyrm guards its hoard. Read its breath, then counter it.",
    banner: null,
    playedCard: null,
    busyUntil: 0,
  };
  drawCards(state, HAND_SIZE);
  rollWyrmHand(state);
  rollIntent(state);
  return state;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      state.deck = shuffled(state.discard, state.rng);
      state.discard = [];
    }
    if (state.deck.length === 0) return;
    state.hand.push(state.deck.pop());
  }
}

export function rollWyrmHand(state) {
  state.wyrmHand = shuffled(WYRM_CARDS, state.rng).slice(0, 4);
}

// The wyrm always shows its next move: an element, a power, and the counter.
export function rollIntent(state) {
  const attacks = state.wyrmHand.filter((c) => c.power > 0);
  const pick = attacks[Math.floor(state.rng() * attacks.length)] || WYRM_CARDS[0];
  const charge = state.turn > 2 && state.rng() < 0.22;
  state.intent = {
    name: pick.name,
    element: pick.element,
    power: pick.power + (charge ? 4 : 0) + Math.floor(state.turn / 2),
    charged: charge,
    counter: COUNTER_OF[pick.element],
  };
}

export function canPlay(state, card) {
  return state.screen === "duel" && card.cost <= state.ember;
}

// Playing a card: same-element chains add +2 each link, a counter-element
// attack doubles against the telegraph, a counter shield negates and reflects.
export function playCard(state, index) {
  const card = state.hand[index];
  if (!card || !canPlay(state, card)) return null;
  state.hand.splice(index, 1);
  state.ember -= card.cost;
  state.discard.push(card);
  if (state.chainElement === card.element) state.chainCount += 1;
  else { state.chainElement = card.element; state.chainCount = 1; }
  state.bestChain = Math.max(state.bestChain, state.chainCount);
  const chainBonus = (state.chainCount - 1) * 2;
  const countersIntent = elementBeats(card.element, state.intent.element);
  let event = { card, chain: state.chainCount, counter: false, amount: 0, kind: card.kind };

  if (card.kind === "attack") {
    let damage = card.power + chainBonus;
    if (countersIntent) { damage *= 2; event.counter = true; state.countersLanded += 1; }
    state.wyrmHp = Math.max(0, state.wyrmHp - damage);
    state.damageDealt += damage;
    event.amount = damage;
    state.log = event.counter
      ? "COUNTER! " + card.name + " doubles against " + ELEMENTS[state.intent.element].name + " for " + damage + "!"
      : card.name + " hits Pyraxis for " + damage + (chainBonus ? " (chain +" + chainBonus + ")" : "") + ".";
    if (card.id === "gale-arrows") drawCards(state, 1);
  } else if (card.kind === "shield") {
    let block = card.power + chainBonus;
    if (countersIntent) {
      block += state.intent.power;
      state.wyrmHp = Math.max(0, state.wyrmHp - 3);
      state.damageDealt += 3;
      event.counter = true;
      state.countersLanded += 1;
      state.log = "COUNTER SHIELD! " + card.name + " negates " + state.intent.name + " and reflects 3!";
    } else {
      state.log = card.name + " raises " + block + " block against " + state.intent.name + ".";
    }
    state.block += block;
    event.amount = block;
  } else if (card.kind === "heal") {
    const healed = Math.min(KNIGHT_MAX_HP - state.knightHp, card.power + chainBonus);
    state.knightHp += healed;
    event.amount = healed;
    state.log = card.name + " mends the knight for " + healed + " HP.";
  } else if (card.kind === "draw") {
    drawCards(state, card.power);
    if (card.id === "second-wind") state.ember += 1;
    event.amount = card.power;
    state.log = card.name + ": draw " + card.power + " cards" + (card.id === "second-wind" ? ", gain 1 ember." : ".");
  }
  if (state.chainCount >= 2) {
    state.banner = { text: ELEMENTS[card.element].name + " CHAIN x" + state.chainCount + "  +" + chainBonus, element: card.element, until: performance.now() + 1400 };
  }
  state.playedCard = { card, at: performance.now() };
  if (state.wyrmHp <= 0) state.screen = "win";
  return event;
}

// End of turn: the telegraphed blow lands through block, then a fresh hand,
// fresh ember and a new readable intent for the next decision.
export function endTurn(state) {
  if (state.screen !== "duel") return null;
  const raw = state.intent.power;
  const through = Math.max(0, raw - state.block);
  state.knightHp = Math.max(0, state.knightHp - through);
  const event = { intent: state.intent, raw, blocked: raw - through, through };
  state.log = through > 0
    ? "Pyraxis uses " + state.intent.name + ": " + through + " damage gets through your block!"
    : "Pyraxis uses " + state.intent.name + " — fully blocked. The hoard trembles.";
  state.block = 0;
  state.chainElement = null;
  state.chainCount = 0;
  state.banner = null;
  if (state.knightHp <= 0) { state.screen = "loss"; return event; }
  state.turn += 1;
  state.ember = EMBER_PER_TURN;
  state.discard.push(...state.hand);
  state.hand = [];
  drawCards(state, HAND_SIZE);
  rollWyrmHand(state);
  rollIntent(state);
  return event;
}

export function duelScore(state) {
  return state.damageDealt * 10 + state.countersLanded * 40 + state.bestChain * 25
    + Math.max(0, 12 - state.turn) * 15 + state.knightHp * 2;
}
