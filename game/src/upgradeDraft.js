// upgradeDraft.js — the 3-card draft between stages. 12 upgrades, each one
// wired into a real physics or economy constant in UPGRADE_STATE.
// One job: offer 3, apply 1, and make the next stage play differently.
const UPGRADES = [
  { id: 'alloy', name: 'ALLOYED STEEL', icon: '◆', desc: 'All beams +25% break strain.', apply: () => { UPGRADE_STATE.steelStrength *= 1.25; } },
  { id: 'rivetgun', name: 'RIVET GUN', icon: '✚', desc: 'All beams +30% break strain.', apply: () => { UPGRADE_STATE.steelStrength *= 1.3; } },
  { id: 'boiler', name: 'BIG BOILER', icon: '♨', desc: 'Steam capacity +50% per stage.', apply: () => { UPGRADE_STATE.steamCapacity *= 1.5; } },
  { id: 'silk', name: 'BALLOON SILK', icon: '○', desc: 'Balloon lift +30%.', apply: () => { UPGRADE_STATE.balloonLift *= 1.3; } },
  { id: 'fuel', name: 'ROCKET FUEL', icon: '▲', desc: 'Rocket thrust +35%.', apply: () => { UPGRADE_STATE.rocketThrust *= 1.35; } },
  { id: 'oak', name: 'OAK TIMBER', icon: '≡', desc: 'Wood beams +40% break strain.', apply: () => { UPGRADE_STATE.woodStrength *= 1.4; } },
  { id: 'cord', name: 'SHOCK CORDS', icon: '∿', desc: 'Cables +50% break strain.', apply: () => { UPGRADE_STATE.cableStrength *= 1.5; } },
  { id: 'ballast', name: 'HEAVY BALLAST', icon: '■', desc: 'Crates +20% mass — harder to hold, worth more.', apply: () => { UPGRADE_STATE.crateMass *= 1.2; } },
  { id: 'axles', name: 'GREASED AXLES', icon: '◎', desc: 'Wheels roll freer: less ground drag.', apply: () => { UPGRADE_STATE.wheelGrip *= 0.5; } },
  { id: 'budget', name: 'CRANE BUDGET', icon: '$', desc: '+40 steel every stage from now on.', apply: () => { UPGRADE_STATE.steelBonus += 40; } },
  { id: 'gyro', name: 'GYRO STABILISER', icon: '◔', desc: 'Quake shake −40%. Towers stand through the drill.', apply: () => { UPGRADE_STATE.quakeDamp *= 0.6; } },
  { id: 'iron', name: 'IRON RIVETS', icon: '●', desc: 'Rivet joints cost 0 rivets from now on.', apply: () => { UPGRADE_STATE.freeJoints = true; } },
];

function dealDraftCards(rng, taken) {
  const pool = UPGRADES.filter((u) => taken.indexOf(u.id) === -1);
  return shuffleCopy(rng, pool).slice(0, 3);
}
function applyUpgrade(upgrade, run) {
  upgrade.apply();
  run.upgradesTaken.push(upgrade.id);
}
