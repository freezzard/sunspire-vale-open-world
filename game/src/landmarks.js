// Giant vale landmarks: spire, dome, gate, windmill and pier.
import { LANDMARKS } from "./world.js";

const INK = "#10231f";

function paintLandmarkTower(ctx, screenX, screenY, landmark) {
  ctx.fillStyle = "rgba(16,35,31,0.25)";
  ctx.beginPath();
  ctx.ellipse(screenX + 16, screenY + 96, 120, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3d6";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillRect(screenX - 52, screenY - 190, 104, 286);
  ctx.strokeRect(screenX - 52, screenY - 190, 104, 286);
  ctx.fillStyle = landmark.tint;
  ctx.beginPath();
  ctx.moveTo(screenX - 84, screenY - 190);
  ctx.lineTo(screenX, screenY - 330);
  ctx.lineTo(screenX + 84, screenY - 190);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ff5d73";
  ctx.beginPath();
  ctx.arc(screenX, screenY - 108, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2fa8d8";
  ctx.fillRect(screenX - 24, screenY + 18, 48, 78);
  ctx.strokeRect(screenX - 24, screenY + 18, 48, 78);
}

function paintLandmarkDome(ctx, screenX, screenY, landmark) {
  ctx.fillStyle = "#fff3d6";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillRect(screenX - 150, screenY - 40, 300, 140);
  ctx.strokeRect(screenX - 150, screenY - 40, 300, 140);
  ctx.fillStyle = landmark.tint;
  ctx.beginPath();
  ctx.arc(screenX, screenY - 40, 150, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath();
  ctx.arc(screenX, screenY - 218, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2fa8d8";
  for (const archOffset of [-96, -32, 32, 96]) {
    ctx.fillRect(screenX + archOffset - 22, screenY + 6, 44, 94);
    ctx.strokeRect(screenX + archOffset - 22, screenY + 6, 44, 94);
  }
}

function paintLandmarkGate(ctx, screenX, screenY, landmark) {
  ctx.fillStyle = "#e9e2ff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillRect(screenX - 170, screenY - 170, 74, 280);
  ctx.strokeRect(screenX - 170, screenY - 170, 74, 280);
  ctx.fillRect(screenX + 96, screenY - 170, 74, 280);
  ctx.strokeRect(screenX + 96, screenY - 170, 74, 280);
  ctx.fillStyle = landmark.tint;
  ctx.fillRect(screenX - 190, screenY - 230, 380, 72);
  ctx.strokeRect(screenX - 190, screenY - 230, 380, 72);
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath();
  ctx.arc(screenX, screenY - 194, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function paintLandmarkMill(ctx, screenX, screenY, clockSeconds) {
  ctx.fillStyle = "#fff3d6";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(screenX - 78, screenY + 110);
  ctx.lineTo(screenX - 42, screenY - 150);
  ctx.lineTo(screenX + 42, screenY - 150);
  ctx.lineTo(screenX + 78, screenY + 110);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(screenX, screenY - 150);
  ctx.rotate(clockSeconds * 0.7);
  ctx.fillStyle = "#ff8a5c";
  for (let bladeIndex = 0; bladeIndex < 4; bladeIndex += 1) {
    ctx.rotate(Math.PI / 2);
    ctx.fillRect(-16, -190, 32, 190);
    ctx.strokeRect(-16, -190, 32, 190);
  }
  ctx.restore();
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath();
  ctx.arc(screenX, screenY - 150, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function paintLandmarkPier(ctx, screenX, screenY) {
  ctx.fillStyle = "#b5793f";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillRect(screenX - 230, screenY - 30, 460, 74);
  ctx.strokeRect(screenX - 230, screenY - 30, 460, 74);
  ctx.fillStyle = "#ff5d73";
  ctx.beginPath();
  ctx.moveTo(screenX - 60, screenY + 110);
  ctx.lineTo(screenX + 130, screenY + 110);
  ctx.lineTo(screenX + 70, screenY + 168);
  ctx.lineTo(screenX - 10, screenY + 168);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(screenX + 34, screenY + 104);
  ctx.lineTo(screenX + 34, screenY - 90);
  ctx.lineTo(screenX + 130, screenY + 104);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function paintAllLandmarks(ctx, camera, clockSeconds) {
  for (const landmark of LANDMARKS) {
    const screenX = landmark.x - camera.x;
    const screenY = landmark.y - camera.y;
    if (screenX < -420 || screenX > 1700 || screenY < -520 || screenY > 1240) {
      continue;
    }
    if (landmark.kind === "spire" || landmark.kind === "lighthouse") {
      paintLandmarkTower(ctx, screenX, screenY, landmark);
    }
    if (landmark.kind === "dome") {
      paintLandmarkDome(ctx, screenX, screenY, landmark);
    }
    if (landmark.kind === "gate") {
      paintLandmarkGate(ctx, screenX, screenY, landmark);
    }
    if (landmark.kind === "windmill") {
      paintLandmarkMill(ctx, screenX, screenY, clockSeconds);
    }
    if (landmark.kind === "pier") {
      paintLandmarkPier(ctx, screenX, screenY);
    }
    ctx.font = "900 27px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    const labelWidth = ctx.measureText(landmark.label).width + 34;
    ctx.fillStyle = "rgba(16,35,31,0.92)";
    ctx.fillRect(screenX - labelWidth / 2, screenY + 118, labelWidth, 42);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(landmark.label, screenX, screenY + 149);
    ctx.textAlign = "left";
  }
}

