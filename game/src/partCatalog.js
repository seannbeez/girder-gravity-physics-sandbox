// partCatalog.js — every buildable part: its costs, strength and behaviour.
// One job: the single source of truth for what the player can build with.
// Costs are the coupled ledger: STEEL builds beams, RIVETS lock joints,
// STEAM powers pistons, balloons and rockets. Upgrades mutate these numbers
// through the shared `UPGRADE_STATE` object (see upgradeDraft.js).
const UPGRADE_STATE = {
  steelStrength: 1.0,   // multiplies every beam break-strain
  woodStrength: 1.0,
  cableStrength: 1.0,
  balloonLift: 1.0,
  rocketThrust: 1.0,
  steamCapacity: 1.0,
  wheelGrip: 1.0,
  crateMass: 1.0,
  freeJoints: false,
  quakeDamp: 1.0,       // quake shake multiplier (1 = full shake)
  steelBonus: 0,        // extra steel granted per stage
};

const PARTS = [
  { id: 'beamWood',   key: '1', name: 'TIMBER BEAM',  steel: 4,  rivets: 0, steam: 0, strength: 0.055, kind: 'beam', mat: 'wood',  desc: 'Cheap span. Snaps under heavy load.' },
  { id: 'beamSteel',  key: '2', name: 'STEEL GIRDER', steel: 10, rivets: 1, steam: 0, strength: 0.11,  kind: 'beam', mat: 'steel', desc: 'Riveted girder. Twice the strain limit.' },
  { id: 'cable',      key: '3', name: 'STEEL CABLE',  steel: 3,  rivets: 0, steam: 0, strength: 0.16,  kind: 'cable', mat: 'cable', desc: 'Holds only in tension. Never in compression.' },
  { id: 'joint',      key: '4', name: 'RIVET JOINT',  steel: 2,  rivets: 1, steam: 0, strength: 0,     kind: 'joint', mat: 'joint', desc: 'A free anchor point. Beams meet here.' },
  { id: 'wheel',      key: '5', name: 'IRON WHEEL',   steel: 8,  rivets: 1, steam: 0, strength: 0,     kind: 'wheel', mat: 'wheel', desc: 'Rolls on ground and ramps. Axle it to a frame.' },
  { id: 'piston',     key: '6', name: 'STEAM PISTON', steel: 12, rivets: 1, steam: 6, strength: 0.09,  kind: 'piston', mat: 'steel', desc: 'Extends on TEST. Burns steam while pushing.' },
  { id: 'balloon',    key: '7', name: 'LIFT BALLOON', steel: 9,  rivets: 0, steam: 4, strength: 0,     kind: 'balloon', mat: 'balloon', desc: 'Pulls up hard. Cabled to your frame.' },
  { id: 'rocket',     key: '8', name: 'ROCKET',       steel: 14, rivets: 1, steam: 10, strength: 0,    kind: 'rocket', mat: 'rocket', desc: 'Thrusts up on TEST. Burns steam fast.' },
  { id: 'weight',     key: '9', name: 'BALLAST',      steel: 5,  rivets: 0, steam: 0, strength: 0,     kind: 'weight', mat: 'weight', desc: 'Dead weight. Anchor a tower — or sink it.' },
];

function partById(id) {
  for (const p of PARTS) if (p.id === id) return p;
  return null;
}
function partStrength(part) {
  if (part.mat === 'wood') return part.strength * UPGRADE_STATE.woodStrength * UPGRADE_STATE.steelStrength;
  if (part.mat === 'cable') return part.strength * UPGRADE_STATE.cableStrength;
  return part.strength * UPGRADE_STATE.steelStrength;
}
function partCost(part) {
  return {
    steel: part.steel,
    rivets: (part.id === 'joint' && UPGRADE_STATE.freeJoints) ? 0 : part.rivets,
    steam: part.steam,
  };
}
