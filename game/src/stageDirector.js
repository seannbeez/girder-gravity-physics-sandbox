// stageDirector.js — stage setup and hazards: crate drops, the brass bell,
// quake drills, the ramp, the crane hook and the 3-phase wrecking boss.
// One job: turn a contract into a live test the player can fail.
function setupStageTest(builder, contract, run, rng) {
  const world = builder.world;
  world.steamLeft = ledgerLeft(builder).steam * UPGRADE_STATE.steamCapacity;
  world.time = 0;
  run.testTime = 0;
  run.holdTimer = 0;
  run.bossPhase = 0;
  if (contract.hazard === 'load') {
    for (let i = 0; i < contract.crates; i++) {
      addCrate(world, 600 + i * 60, 120, 8 * UPGRADE_STATE.crateMass);
    }
  }
  if (contract.hazard === 'bell') {
    const bell = addCrate(world, 640, 90, 14 * UPGRADE_STATE.crateMass);
    bell.r = 22;
  }
  if (contract.hazard === 'lift') {
    addCrate(world, 640, 420, 8 * UPGRADE_STATE.crateMass);
  }
  if (contract.hazard === 'boss') {
    addWreckingBall(world, 640, 60);
    // The flag: a tall marker point the player must keep standing.
    const flag = addPoint(world, 640, 300, 1, 'flag');
    flag.r = 6;
    const foot = findPointNear(world, 640, GROUND_Y - 20, 400) || addPoint(world, 640, GROUND_Y - 20, 0, 'node');
    addBeam(world, foot, flag, partById('beamSteel'));
  }
  if (contract.hazard === 'ramp') {
    // A starter ramp wedge is part of the yard, not the player's build.
    const a = addPoint(world, 120, 560, 0, 'node');
    const b = addPoint(world, 280, 520, 0, 'node');
    addBeam(world, a, b, partById('beamSteel'));
  }
  return world;
}
function updateHazards(builder, contract, run, rng, audio) {
  const world = builder.world;
  if (contract.hazard === 'quake' && run.testRunning && run.testTime > 120 && world.shake <= 0) {
    world.shake = UPGRADE_STATE.quakeDamp;
    if (audio) audio.rumble();
  }
  if (contract.hazard === 'boss' && run.testRunning) {
    const t = run.testTime;
    if (t > 60 && run.bossPhase === 0) {
      run.bossPhase = 1;
      if (world.ball) world.ball.swing = 1;
      if (audio) audio.rumble();
    }
    if (t > 420 && run.bossPhase === 1) {
      run.bossPhase = 2;
      world.shake = UPGRADE_STATE.quakeDamp;
      if (audio) audio.rumble();
    }
    if (t > 780 && run.bossPhase === 2) {
      run.bossPhase = 3;
      world.wind = 1.6;
      if (audio) audio.rumble();
    }
  }
  if (contract.hazard === 'boss' && run.bossPhase >= 3 && world.wind === 0) {
    world.wind = 0;
  }
}
function bossPhaseName(phase) {
  if (phase === 0) return 'CREW ARRIVES…';
  if (phase === 1) return 'PHASE 1 — WRECKING BALL';
  if (phase === 2) return 'PHASE 2 — QUAKE';
  return 'PHASE 3 — GALE';
}
