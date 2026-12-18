// Ember Duel card catalogue: four elements told apart by colour AND shape,
// a counter cycle the player can read at a glance, and the knight's deck.

export const ELEMENTS = {
  flame: { name: "FLAME", shape: "flame", color: "#ff5a26", deep: "#8f1d05", pale: "#ffd9a8", beats: "stone" },
  tide:  { name: "TIDE",  shape: "droplet", color: "#22b8e6", deep: "#075a7d", pale: "#c8f2ff", beats: "flame" },
  stone: { name: "STONE", shape: "diamond", color: "#f2a81d", deep: "#7d4d05", pale: "#ffe9b8", beats: "gale" },
  gale:  { name: "GALE",  shape: "swirl", color: "#3fd96b", deep: "#0d6b32", pale: "#cdf7d8", beats: "tide" },
};

export const COUNTER_OF = { flame: "tide", tide: "gale", stone: "flame", gale: "stone" };

export function elementBeats(attacker, defender) {
  return ELEMENTS[attacker].beats === defender;
}

// kind: attack = damage to the wyrm, shield = block the telegraphed blow,
// heal = mend the knight, draw = draw cards and gain ember.
export const CARD_LIBRARY = [
  { id: "ember-slash",  name: "Ember Slash",   element: "flame", kind: "attack", cost: 1, power: 6,  text: "Deal 6. Chain FLAME for +2." },
  { id: "magma-lance",  name: "Magma Lance",   element: "flame", kind: "attack", cost: 2, power: 9,  text: "Deal 9. Melts STONE guard." },
  { id: "cinder-ward",  name: "Cinder Ward",   element: "flame", kind: "shield", cost: 1, power: 7,  text: "Block 7. Counters STONE." },
  { id: "tide-spear",   name: "Tide Spear",    element: "tide",  kind: "attack", cost: 1, power: 6,  text: "Deal 6. Doubles vs FLAME." },
  { id: "deluge",       name: "Deluge",        element: "tide",  kind: "attack", cost: 3, power: 13, text: "Deal 13. Drowns FLAME breath." },
  { id: "mist-veil",    name: "Mist Veil",     element: "tide",  kind: "shield", cost: 1, power: 8,  text: "Block 8. Counters FLAME." },
  { id: "spring-mend",  name: "Spring Mend",   element: "tide",  kind: "heal",   cost: 1, power: 6,  text: "Heal 6 HP." },
  { id: "boulder-fist", name: "Boulder Fist",  element: "stone", kind: "attack", cost: 2, power: 10, text: "Deal 10. Crushes GALE." },
  { id: "granite-wall", name: "Granite Wall",  element: "stone", kind: "shield", cost: 1, power: 9,  text: "Block 9. Counters GALE." },
  { id: "hoard-greed",  name: "Hoard Greed",   element: "stone", kind: "draw",   cost: 0, power: 2,  text: "Draw 2 cards." },
  { id: "gale-arrows",  name: "Gale Arrows",   element: "gale",  kind: "attack", cost: 1, power: 5,  text: "Deal 5, then draw 1." },
  { id: "cyclone",      name: "Cyclone",       element: "gale",  kind: "attack", cost: 2, power: 9,  text: "Deal 9. Scatters TIDE." },
  { id: "wind-aegis",   name: "Wind Aegis",    element: "gale",  kind: "shield", cost: 1, power: 7,  text: "Block 7. Counters TIDE." },
  { id: "ember-heart",  name: "Ember Heart",   element: "flame", kind: "heal",   cost: 2, power: 9,  text: "Heal 9 HP." },
  { id: "second-wind",  name: "Second Wind",   element: "gale",  kind: "draw",   cost: 1, power: 2,  text: "Draw 2, gain 1 ember." },
];

export function buildKnightDeck(shuffle) {
  const copies = {
    "ember-slash": 3, "magma-lance": 2, "cinder-ward": 2,
    "tide-spear": 3, "deluge": 1, "mist-veil": 3, "spring-mend": 2,
    "boulder-fist": 2, "granite-wall": 2, "hoard-greed": 2,
    "gale-arrows": 2, "cyclone": 2, "wind-aegis": 2,
    "ember-heart": 1, "second-wind": 2,
  };
  const deck = [];
  for (const card of CARD_LIBRARY) {
    for (let i = 0; i < (copies[card.id] || 1); i++) deck.push({ ...card, uid: card.id + "-" + i });
  }
  return shuffle(deck);
}

// The wyrm's own hand: face-up breath and claw cards the knight can read.
export const WYRM_CARDS = [
  { name: "Flame Breath", element: "flame", power: 8 },
  { name: "Ember Claw", element: "flame", power: 6 },
  { name: "Steam Jet", element: "tide", power: 7 },
  { name: "Tail Slam", element: "stone", power: 9 },
  { name: "Wing Buffet", element: "gale", power: 6 },
  { name: "Hoard Guard", element: "stone", power: 0 },
  { name: "Furnace Charge", element: "flame", power: 0 },
  { name: "Scald Spit", element: "tide", power: 5 },
];
