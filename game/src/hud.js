// Heads-up display: quest banner, health, gold, compass and vale map.
import { DISTRICTS, LANDMARKS, ROAD_ROUTE, VALE_HEIGHT, VALE_WIDTH, riverCenterY } from "./world.js";
import { questBannerText } from "./quests.js";

const INK = "#10231f";

function paintPanel(ctx, panelX, panelY, panelW, panelH) {
  ctx.fillStyle = "rgba(16,35,31,0.92)";
  ctx.strokeStyle = "#ffcf4d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 16);
  ctx.fill();
  ctx.stroke();
}

function paintQuestBanner(ctx, gameState) {
  paintPanel(ctx, 24, 20, 760, 104);
  ctx.fillStyle = "#ffcf4d";
  ctx.font = "900 24px Trebuchet MS, sans-serif";
  ctx.fillText("QUEST " + (gameState.questIndex + 1) + "/6 · SUNSPIRE VALE", 48, 58);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 33px Trebuchet MS, sans-serif";
  ctx.fillText(questBannerText(gameState), 48, 102);
}

function paintStatusCluster(ctx, gameState) {
  paintPanel(ctx, 24, 140, 470, 118);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 27px Trebuchet MS, sans-serif";
  const travelMode = gameState.hero.ridingCart ? "CART ×2 SPEED" : "ON FOOT";
  ctx.fillText("♥ " + gameState.health + "   ◆ " + gameState.score + " GOLD", 48, 184);
  ctx.fillStyle = "#7be495";
  ctx.fillText("✦ SHARDS " + gameState.shards + "/24   " + travelMode, 48, 228);
  ctx.fillStyle = "#26355e";
  ctx.fillRect(48, 240, 400, 0);
  ctx.fillStyle = "#ff5d73";
  ctx.fillRect(48, 238, Math.max(0, gameState.health) * 4, 10);
}

function paintCompassStrip(ctx, gameState) {
  const heroAngle = Math.atan2(gameState.targetPoint.y - gameState.hero.y, gameState.targetPoint.x - gameState.hero.x);
  const compassNames = ["EAST →", "SOUTH-EAST ↘", "SOUTH ↓", "SOUTH-WEST ↙", "WEST ←", "NORTH-WEST ↖", "NORTH ↑", "NORTH-EAST ↗"];
  const compassIndex = Math.round(((heroAngle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
  const targetDistance = Math.round(Math.hypot(gameState.targetPoint.x - gameState.hero.x, gameState.targetPoint.y - gameState.hero.y) / 10);
  paintPanel(ctx, 24, 272, 380, 58);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 26px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ROUTE " + compassNames[compassIndex] + "  " + targetDistance + "m", 214, 310);
  ctx.textAlign = "left";
}

export function paintValeMap(ctx, gameState, mapX, mapY, mapW, mapH) {
  const scaleX = mapW / VALE_WIDTH;
  const scaleY = mapH / VALE_HEIGHT;
  ctx.fillStyle = "rgba(16,35,31,0.94)";
  ctx.strokeStyle = "#ffcf4d";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(mapX - 10, mapY - 44, mapW + 20, mapH + 56, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 25px Trebuchet MS, sans-serif";
  ctx.fillText("VALE MAP", mapX + 4, mapY - 12);
  for (const district of DISTRICTS) {
    ctx.fillStyle = district.ground;
    ctx.fillRect(mapX + district.x * scaleX, mapY + district.y * scaleY, district.w * scaleX, district.h * scaleY);
  }
  ctx.strokeStyle = "#2fa8d8";
  ctx.lineWidth = 9;
  ctx.beginPath();
  for (let riverX = 0; riverX <= VALE_WIDTH; riverX += 120) {
    const pointX = mapX + riverX * scaleX;
    const pointY = mapY + riverCenterY(riverX) * scaleY;
    if (riverX === 0) {
      ctx.moveTo(pointX, pointY);
    }
    if (riverX > 0) {
      ctx.lineTo(pointX, pointY);
    }
  }
  ctx.stroke();
  ctx.strokeStyle = "#fff3d6";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ROAD_ROUTE.forEach((roadPoint, pointIndex) => {
    const pointX = mapX + roadPoint[0] * scaleX;
    const pointY = mapY + roadPoint[1] * scaleY;
    if (pointIndex === 0) {
      ctx.moveTo(pointX, pointY);
    }
    if (pointIndex > 0) {
      ctx.lineTo(pointX, pointY);
    }
  });
  ctx.stroke();
  for (const landmark of LANDMARKS) {
    ctx.fillStyle = landmark.tint;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mapX + landmark.x * scaleX, mapY + landmark.y * scaleY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffcf4d";
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(mapX + gameState.hero.x * scaleX, mapY + gameState.hero.y * scaleY);
  ctx.lineTo(mapX + gameState.targetPoint.x * scaleX, mapY + gameState.targetPoint.y * scaleY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffcf4d";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(mapX + gameState.targetPoint.x * scaleX, mapY + gameState.targetPoint.y * scaleY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(mapX + gameState.hero.x * scaleX, mapY + gameState.hero.y * scaleY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#10231f";
  ctx.font = "900 15px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("YOU", mapX + gameState.hero.x * scaleX, mapY + gameState.hero.y * scaleY + 5);
  ctx.textAlign = "left";
}

function paintControlsHint(ctx) {
  paintPanel(ctx, 24, 646, 820, 54);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 24px Trebuchet MS, sans-serif";
  ctx.fillText("WASD / ARROWS move · SPACE cart · M map · R restart · dodge red cones", 46, 682);
}

function paintEventToast(ctx, gameState) {
  if (!gameState.toastText) {
    return;
  }
  ctx.font = "900 34px Trebuchet MS, sans-serif";
  const toastWidth = ctx.measureText(gameState.toastText).width + 64;
  paintPanel(ctx, 640 - toastWidth / 2, 560, toastWidth, 64);
  ctx.fillStyle = "#ffcf4d";
  ctx.textAlign = "center";
  ctx.fillText(gameState.toastText, 640, 604);
  ctx.textAlign = "left";
}

export function paintValeHud(ctx, gameState) {
  paintQuestBanner(ctx, gameState);
  paintStatusCluster(ctx, gameState);
  paintCompassStrip(ctx, gameState);
  paintValeMap(ctx, gameState, 884, 76, 348, 232);
  paintControlsHint(ctx);
  paintEventToast(ctx, gameState);
}

export function paintTitleCard(ctx, gameState) {
  paintPanel(ctx, 215, 30, 850, 196);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffcf4d";
  ctx.font = "900 72px Trebuchet MS, sans-serif";
  ctx.fillText("SUNSPIRE VALE", 640, 112);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 32px Trebuchet MS, sans-serif";
  ctx.fillText("OPEN WORLD COURIER · 3 DISTRICTS · 6 DELIVERIES", 640, 158);
  ctx.fillStyle = "#7be495";
  ctx.font = "900 30px Trebuchet MS, sans-serif";
  ctx.fillText("PRESS ENTER OR CLICK TO RIDE", 640, 202);
  ctx.textAlign = "left";
  paintValeMap(ctx, gameState, 892, 452, 348, 232);
  paintPanel(ctx, 24, 646, 820, 54);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 24px Trebuchet MS, sans-serif";
  ctx.fillText("WASD / ARROWS move · SPACE cart · follow the gold route", 46, 682);
}

export function paintEndCard(ctx, gameState) {
  const wonGame = gameState.phase === "won";
  ctx.fillStyle = wonGame ? "rgba(20,90,60,0.5)" : "rgba(90,20,35,0.52)";
  ctx.fillRect(0, 0, 1280, 720);
  paintPanel(ctx, 240, 150, 800, 360);
  ctx.textAlign = "center";
  ctx.fillStyle = wonGame ? "#7be495" : "#ff8fa3";
  ctx.font = "900 68px Trebuchet MS, sans-serif";
  ctx.fillText(wonGame ? "VALE DELIVERED!" : "CAUGHT IN THE VALE", 640, 252);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 34px Trebuchet MS, sans-serif";
  ctx.fillText("GOLD " + gameState.score + " · SHARDS " + gameState.shards + "/24", 640, 322);
  ctx.font = "700 28px Trebuchet MS, sans-serif";
  ctx.fillText(wonGame ? "Every parcel reached its landmark." : "The sentries kept the last parcel.", 640, 374);
  ctx.fillStyle = "#ffcf4d";
  ctx.font = "900 32px Trebuchet MS, sans-serif";
  ctx.fillText("PRESS R TO RIDE AGAIN", 640, 448);
  ctx.textAlign = "left";
  paintValeMap(ctx, gameState, 430, 536, 420, 160);
}
