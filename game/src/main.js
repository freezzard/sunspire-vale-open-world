// Sunspire Vale entrypoint: state, camera, quest loop and scenes.
import { VALE_HEIGHT, VALE_WIDTH, buildValeWorld, isInRiver } from "./world.js";
import { QUEST_CHAIN, advanceQuestOnArrival, questTargetPoint } from "./quests.js";
import { buildSentryPatrols, heroCaughtBySentry, sentryPoseAt } from "./sentries.js";
import { paintValeScene } from "./render.js";
import { paintEndCard, paintTitleCard, paintValeHud } from "./hud.js";
import { createValeInput } from "./input.js";
import { createValeChimes } from "./audio.js";

const valeCanvas = document.getElementById("vale-canvas");
const valeCtx = valeCanvas.getContext("2d");
const valeInput = createValeInput(valeCanvas);
const valeChimes = createValeChimes();
const sceneName = new URLSearchParams(window.location.search).get("scene") || "play";

function freshValeState() {
  return {
    phase: "title",
    world: buildValeWorld(),
    sentryPatrols: buildSentryPatrols(),
    hero: { x: 760, y: 1960, ridingCart: false, carryingParcel: false },
    questIndex: 0,
    carryingParcel: false,
    score: 0,
    shards: 0,
    health: 100,
    clockSeconds: 0,
    toastText: "",
    toastUntil: 0,
    hurtCooldownUntil: 0,
    targetPoint: { x: 760, y: 2050, label: "HARBOR PIER" }
  };
}

let gameState = freshValeState();

function applyScenePreset(presetName) {
  if (presetName === "cover") {
    gameState.phase = "title";
    gameState.hero = { x: 1320, y: 1330, ridingCart: true, carryingParcel: true };
    gameState.questIndex = 1;
    gameState.carryingParcel = true;
    gameState.score = 240;
    gameState.shards = 7;
    gameState.clockSeconds = 6.5;
  }
  if (presetName === "explore") {
    gameState.phase = "riding";
    gameState.hero = { x: 1450, y: 900, ridingCart: true, carryingParcel: true };
    gameState.questIndex = 1;
    gameState.carryingParcel = true;
    gameState.score = 360;
    gameState.shards = 11;
    gameState.clockSeconds = 14.25;
    gameState.toastText = "PARCEL ON BOARD! Spice Crate";
    gameState.toastUntil = 999;
  }
  if (presetName === "quest") {
    gameState.phase = "riding";
    gameState.hero = { x: 1040, y: 1560, ridingCart: false, carryingParcel: true };
    gameState.questIndex = 0;
    gameState.carryingParcel = true;
    gameState.score = 120;
    gameState.shards = 5;
    gameState.health = 82;
    gameState.clockSeconds = 21.75;
    gameState.toastText = "CROSS THE BRIDGE — SENTRY AHEAD!";
    gameState.toastUntil = 999;
  }
  if (presetName === "win") {
    gameState.phase = "won";
    gameState.hero = { x: 1800, y: 760, ridingCart: true, carryingParcel: false };
    gameState.questIndex = 5;
    gameState.score = 1280;
    gameState.shards = 19;
    gameState.clockSeconds = 32.5;
  }
  gameState.hero.carryingParcel = gameState.carryingParcel;
  if (gameState.questIndex < QUEST_CHAIN.length) {
    gameState.targetPoint = questTargetPoint(gameState);
  }
}

function cameraForHero() {
  const cameraX = Math.min(Math.max(gameState.hero.x - 640, 0), VALE_WIDTH - 1280);
  const titleLift = gameState.phase === "title" ? 150 : 0;
  const cameraY = Math.min(Math.max(gameState.hero.y - 360 - titleLift, 0), VALE_HEIGHT - 720);
  return { x: cameraX, y: cameraY };
}

function collectNearbyShards() {
  for (const sunShard of gameState.world.sunShards) {
    const shardDistance = Math.hypot(gameState.hero.x - sunShard.x, gameState.hero.y - sunShard.y);
    if (!sunShard.taken && shardDistance < 74) {
      sunShard.taken = true;
      gameState.shards += 1;
      gameState.score += 15;
      gameState.toastText = "SUN SHARD +15 GOLD";
      gameState.toastUntil = gameState.clockSeconds + 1.6;
      valeChimes.playPickupChime();
    }
  }
}

function checkSentryDanger() {
  if (gameState.clockSeconds < gameState.hurtCooldownUntil) {
    return;
  }
  for (const sentryPatrol of gameState.sentryPatrols) {
    const sentryPose = sentryPoseAt(sentryPatrol, gameState.clockSeconds);
    if (heroCaughtBySentry(sentryPose, gameState.hero.x, gameState.hero.y)) {
      gameState.health -= 18;
      gameState.hurtCooldownUntil = gameState.clockSeconds + 1.4;
      gameState.toastText = "SENTRY SPOTTED YOU! -18 ♥";
      gameState.toastUntil = gameState.clockSeconds + 1.8;
      valeChimes.playSentryAlarm();
      if (gameState.health <= 0) {
        gameState.health = 0;
        gameState.phase = "lost";
      }
    }
  }
}

function stepValeWorld(stepSeconds) {
  gameState.clockSeconds += stepSeconds;
  if (gameState.phase !== "riding") {
    return;
  }
  const camera = cameraForHero();
  const steerVector = valeInput.readSteerVector(gameState.hero.x - camera.x, gameState.hero.y - camera.y);
  const heroSpeed = gameState.hero.ridingCart ? 560 : 300;
  const nextHeroX = Math.min(Math.max(gameState.hero.x + steerVector.x * heroSpeed * stepSeconds, 70), VALE_WIDTH - 70);
  const nextHeroY = Math.min(Math.max(gameState.hero.y + steerVector.y * heroSpeed * stepSeconds, 70), VALE_HEIGHT - 70);
  if (!isInRiver(nextHeroX, nextHeroY)) {
    gameState.hero.x = nextHeroX;
    gameState.hero.y = nextHeroY;
  }
  if (isInRiver(nextHeroX, nextHeroY)) {
    gameState.toastText = "RIVER! CROSS AT A BRIDGE";
    gameState.toastUntil = gameState.clockSeconds + 1.2;
  }
  gameState.targetPoint = questTargetPoint(gameState);
  const questEvent = advanceQuestOnArrival(gameState, gameState.hero.x, gameState.hero.y);
  gameState.hero.carryingParcel = gameState.carryingParcel;
  if (questEvent) {
    gameState.toastText = questEvent;
    gameState.toastUntil = gameState.clockSeconds + 2.2;
    if (questEvent.startsWith("DELIVERED")) {
      valeChimes.playDeliveryFanfare();
    }
    if (questEvent.startsWith("PARCEL")) {
      valeChimes.playPickupChime();
    }
  }
  if (gameState.questIndex < QUEST_CHAIN.length) {
    gameState.targetPoint = questTargetPoint(gameState);
  }
  collectNearbyShards();
  checkSentryDanger();
}

function handleValePresses() {
  const startPressed = valeInput.consumePress("enter") || valeInput.consumePress("pointer");
  if (gameState.phase === "title" && startPressed) {
    gameState.phase = "riding";
  }
  if (valeInput.consumePress(" ")) {
    if (gameState.phase === "title") {
      gameState.phase = "riding";
    }
    if (gameState.phase === "riding") {
      gameState.hero.ridingCart = !gameState.hero.ridingCart;
      gameState.toastText = gameState.hero.ridingCart ? "CART ON — DOUBLE SPEED!" : "ON FOOT";
      gameState.toastUntil = gameState.clockSeconds + 1.4;
    }
  }
  if (valeInput.consumePress("r")) {
    const keepScene = sceneName;
    gameState = freshValeState();
    if (keepScene !== "play") {
      applyScenePreset(keepScene);
    }
    if (keepScene === "play") {
      gameState.phase = "riding";
    }
  }
}

function paintValeFrame() {
  const camera = cameraForHero();
  paintValeScene(valeCtx, {
    camera,
    hero: gameState.hero,
    world: gameState.world,
    sentryPatrols: gameState.sentryPatrols,
    targetPoint: gameState.targetPoint,
    clockSeconds: gameState.clockSeconds
  });
  if (gameState.clockSeconds > gameState.toastUntil) {
    gameState.toastText = "";
  }
  if (gameState.phase !== "title") {
    paintValeHud(valeCtx, gameState);
  }
  if (gameState.phase === "title") {
    paintTitleCard(valeCtx, gameState);
  }
  if (gameState.phase === "won" || gameState.phase === "lost") {
    paintEndCard(valeCtx, gameState);
  }
}

applyScenePreset(sceneName);
window.__valeState = () => ({
  phase: gameState.phase,
  questIndex: gameState.questIndex,
  score: gameState.score,
  shards: gameState.shards,
  health: gameState.health,
  heroX: Math.round(gameState.hero.x),
  heroY: Math.round(gameState.hero.y)
});

let lastFrameStamp = performance.now();
function valeAnimationLoop(frameStamp) {
  const stepSeconds = Math.min((frameStamp - lastFrameStamp) / 1000, 0.05);
  lastFrameStamp = frameStamp;
  handleValePresses();
  if (sceneName === "play") {
    stepValeWorld(stepSeconds);
  }
  paintValeFrame();
  window.requestAnimationFrame(valeAnimationLoop);
}
window.requestAnimationFrame(valeAnimationLoop);
