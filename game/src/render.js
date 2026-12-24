// Canvas painter for Sunspire Vale: districts, river, landmarks, hero.
import { DISTRICTS, ROAD_ROUTE, riverCenterY } from "./world.js";
import { sentryPoseAt } from "./sentries.js";
import { paintAllLandmarks } from "./landmarks.js";

const INK = "#10231f";

function paintDistrictBands(ctx, camera) {
  for (const district of DISTRICTS) {
    ctx.fillStyle = district.ground;
    ctx.fillRect(district.x - camera.x, district.y - camera.y, district.w, district.h);
    ctx.fillStyle = district.meadow;
    for (let stripeIndex = 0; stripeIndex < 9; stripeIndex += 1) {
      const stripeY = district.y + stripeIndex * 92 - camera.y;
      ctx.fillRect(district.x - camera.x, stripeY, district.w, 34);
    }
    ctx.fillStyle = "rgba(16,35,31,0.55)";
    ctx.font = "800 30px Trebuchet MS, sans-serif";
    ctx.fillText(district.name.toUpperCase(), district.x + 36 - camera.x, district.y + 52 - camera.y);
  }
}

function paintRiverAndBridges(ctx, camera, clockSeconds) {
  ctx.strokeStyle = "#2fa8d8";
  ctx.lineWidth = 156;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let riverX = -80; riverX <= 3680; riverX += 80) {
    const riverY = riverCenterY(riverX);
    if (riverX === -80) {
      ctx.moveTo(riverX - camera.x, riverY - camera.y);
    }
    if (riverX > -80) {
      ctx.lineTo(riverX - camera.x, riverY - camera.y);
    }
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = 7;
  ctx.setLineDash([46, 34]);
  ctx.lineDashOffset = -clockSeconds * 46;
  ctx.stroke();
  ctx.setLineDash([]);
  for (const bridgeX of [1010, 2990]) {
    const bridgeY = riverCenterY(bridgeX);
    ctx.fillStyle = "#b5793f";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.fillRect(bridgeX - 78 - camera.x, bridgeY - 128 - camera.y, 156, 256);
    ctx.strokeRect(bridgeX - 78 - camera.x, bridgeY - 128 - camera.y, 156, 256);
    ctx.fillStyle = "#8a5a2b";
    for (let plankIndex = 0; plankIndex < 7; plankIndex += 1) {
      ctx.fillRect(bridgeX - 78 - camera.x, bridgeY - 112 + plankIndex * 34 - camera.y, 156, 12);
    }
  }
}

function paintRoadRoute(ctx, camera) {
  ctx.strokeStyle = "#e8d9ae";
  ctx.lineWidth = 64;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ROAD_ROUTE.forEach((roadPoint, pointIndex) => {
    if (pointIndex === 0) {
      ctx.moveTo(roadPoint[0] - camera.x, roadPoint[1] - camera.y);
    }
    if (pointIndex > 0) {
      ctx.lineTo(roadPoint[0] - camera.x, roadPoint[1] - camera.y);
    }
  });
  ctx.stroke();
  ctx.strokeStyle = "#fff8e2";
  ctx.lineWidth = 8;
  ctx.setLineDash([34, 28]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function paintQuestRoute(ctx, camera, hero, targetPoint, clockSeconds) {
  ctx.strokeStyle = "#ffcf4d";
  ctx.lineWidth = 9;
  ctx.setLineDash([26, 20]);
  ctx.lineDashOffset = -clockSeconds * 70;
  ctx.beginPath();
  ctx.moveTo(hero.x - camera.x, hero.y - camera.y);
  ctx.lineTo(targetPoint.x - camera.x, targetPoint.y - camera.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulseRadius = 62 + Math.sin(clockSeconds * 4) * 10;
  ctx.strokeStyle = "#ffcf4d";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(targetPoint.x - camera.x, targetPoint.y - camera.y, pulseRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffcf4d";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(targetPoint.x - camera.x, targetPoint.y - 150 - camera.y);
  ctx.lineTo(targetPoint.x + 34 - camera.x, targetPoint.y - 104 - camera.y);
  ctx.lineTo(targetPoint.x - camera.x, targetPoint.y - 58 - camera.y);
  ctx.lineTo(targetPoint.x - 34 - camera.x, targetPoint.y - 104 - camera.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function paintValeProps(ctx, camera, world, clockSeconds) {
  const stallTints = ["#ff5d73", "#ffcf4d", "#4dc9ff", "#7be495"];
  for (const stall of world.marketStalls) {
    const stallX = stall.x - camera.x;
    const stallY = stall.y - camera.y;
    ctx.fillStyle = "#fff3d6";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(stallX - 44, stallY - 18, 88, 58);
    ctx.strokeRect(stallX - 44, stallY - 18, 88, 58);
    ctx.fillStyle = stallTints[stall.huePick];
    ctx.beginPath();
    ctx.moveTo(stallX - 58, stallY - 18);
    ctx.lineTo(stallX, stallY - 74);
    ctx.lineTo(stallX + 58, stallY - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const pineTree of world.pineTrees) {
    const treeX = pineTree.x - camera.x;
    const treeY = pineTree.y - camera.y;
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(treeX - 7, treeY + pineTree.size * 0.4, 14, 26);
    ctx.fillStyle = "#1f7a4d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(treeX, treeY - pineTree.size);
    ctx.lineTo(treeX + pineTree.size * 0.62, treeY + pineTree.size * 0.55);
    ctx.lineTo(treeX - pineTree.size * 0.62, treeY + pineTree.size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const stoneBlock of world.stoneBlocks) {
    ctx.fillStyle = "#cbbfa5";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillRect(stoneBlock.x - camera.x, stoneBlock.y - camera.y, stoneBlock.w, stoneBlock.h);
    ctx.strokeRect(stoneBlock.x - camera.x, stoneBlock.y - camera.y, stoneBlock.w, stoneBlock.h);
  }
  const sailTints = ["#ffffff", "#ffcf4d", "#ff8a5c"];
  for (const harborBoat of world.harborBoats) {
    const boatX = harborBoat.x - camera.x;
    const boatY = harborBoat.y - camera.y + Math.sin(clockSeconds * 2 + harborBoat.x) * 4;
    ctx.fillStyle = "#8a5a2b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(boatX - 52, boatY);
    ctx.lineTo(boatX + 52, boatY);
    ctx.lineTo(boatX + 30, boatY + 30);
    ctx.lineTo(boatX - 30, boatY + 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = sailTints[harborBoat.sailPick];
    ctx.beginPath();
    ctx.moveTo(boatX, boatY - 4);
    ctx.lineTo(boatX, boatY - 78);
    ctx.lineTo(boatX + 44, boatY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const sunShard of world.sunShards) {
    if (sunShard.taken) {
      continue;
    }
    const shardX = sunShard.x - camera.x;
    const shardY = sunShard.y - camera.y + Math.sin(clockSeconds * 3 + sunShard.x) * 6;
    ctx.fillStyle = "#ffcf4d";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shardX, shardY - 30);
    ctx.lineTo(shardX + 22, shardY);
    ctx.lineTo(shardX, shardY + 30);
    ctx.lineTo(shardX - 22, shardY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function paintSentryGuards(ctx, camera, sentryPatrols, clockSeconds) {
  for (const sentryPatrol of sentryPatrols) {
    const sentryPose = sentryPoseAt(sentryPatrol, clockSeconds);
    const guardX = sentryPose.x - camera.x;
    const guardY = sentryPose.y - camera.y;
    ctx.fillStyle = "rgba(255,93,115,0.34)";
    ctx.beginPath();
    ctx.moveTo(guardX, guardY);
    ctx.arc(guardX, guardY, 300, sentryPose.facing - 0.52, sentryPose.facing + 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ff5d73";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#26355e";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(guardX, guardY - 26, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffcf4d";
    ctx.fillRect(guardX - 34, guardY + 2, 68, 54);
    ctx.strokeRect(guardX - 34, guardY + 2, 68, 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 34px Trebuchet MS, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("!", guardX, guardY - 68);
    ctx.textAlign = "left";
  }
}

function paintHeroCourier(ctx, camera, hero, clockSeconds) {
  const heroX = hero.x - camera.x;
  const heroY = hero.y - camera.y;
  const bobOffset = Math.abs(Math.sin(clockSeconds * 9)) * 7;
  ctx.fillStyle = "rgba(16,35,31,0.3)";
  ctx.beginPath();
  ctx.ellipse(heroX, heroY + 58, 74, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  if (hero.ridingCart) {
    ctx.fillStyle = "#ff8a5c";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.fillRect(heroX - 96, heroY + 6 - bobOffset, 192, 52);
    ctx.strokeRect(heroX - 96, heroY + 6 - bobOffset, 192, 52);
    ctx.fillStyle = "#26355e";
    for (const wheelOffset of [-62, 62]) {
      ctx.beginPath();
      ctx.arc(heroX + wheelOffset, heroY + 66 - bobOffset, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffcf4d";
      ctx.beginPath();
      ctx.arc(heroX + wheelOffset, heroY + 66 - bobOffset, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#26355e";
    }
    ctx.fillStyle = "#ffcf4d";
    ctx.beginPath();
    ctx.moveTo(heroX - 96, heroY + 6 - bobOffset);
    ctx.lineTo(heroX - 150, heroY - 58 - bobOffset);
    ctx.lineTo(heroX - 40, heroY - 20 - bobOffset);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const bodyLift = hero.ridingCart ? 54 : 0;
  ctx.fillStyle = "#0fb5a8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillRect(heroX - 34, heroY - 66 - bobOffset - bodyLift, 68, 92);
  ctx.strokeRect(heroX - 34, heroY - 66 - bobOffset - bodyLift, 68, 92);
  ctx.fillStyle = "#ffd9a8";
  ctx.beginPath();
  ctx.arc(heroX, heroY - 102 - bobOffset - bodyLift, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ff5d73";
  ctx.beginPath();
  ctx.arc(heroX, heroY - 116 - bobOffset - bodyLift, 38, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(heroX - 52, heroY - 122 - bobOffset - bodyLift, 104, 14);
  ctx.strokeRect(heroX - 52, heroY - 122 - bobOffset - bodyLift, 104, 14);
  ctx.fillStyle = "#10231f";
  ctx.beginPath();
  ctx.arc(heroX - 13, heroY - 102 - bobOffset - bodyLift, 5, 0, Math.PI * 2);
  ctx.arc(heroX + 13, heroY - 102 - bobOffset - bodyLift, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#10231f";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(heroX, heroY - 90 - bobOffset - bodyLift, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  if (hero.carryingParcel) {
    ctx.fillStyle = "#b5793f";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.fillRect(heroX + 30, heroY - 62 - bobOffset - bodyLift, 58, 50);
    ctx.strokeRect(heroX + 30, heroY - 62 - bobOffset - bodyLift, 58, 50);
    ctx.strokeStyle = "#ffcf4d";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(heroX + 59, heroY - 62 - bobOffset - bodyLift);
    ctx.lineTo(heroX + 59, heroY - 12 - bobOffset - bodyLift);
    ctx.stroke();
  }
  ctx.font = "900 24px Trebuchet MS, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(16,35,31,0.92)";
  ctx.fillRect(heroX - 62, heroY + 84, 124, 36);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(hero.ridingCart ? "YOU · CART" : "YOU", heroX, heroY + 110);
  ctx.textAlign = "left";
}

export function paintValeScene(ctx, viewState) {
  const camera = viewState.camera;
  paintDistrictBands(ctx, camera);
  paintRiverAndBridges(ctx, camera, viewState.clockSeconds);
  paintRoadRoute(ctx, camera);
  paintQuestRoute(ctx, camera, viewState.hero, viewState.targetPoint, viewState.clockSeconds);
  paintValeProps(ctx, camera, viewState.world, viewState.clockSeconds);
  paintAllLandmarks(ctx, camera, viewState.clockSeconds);
  paintSentryGuards(ctx, camera, viewState.sentryPatrols, viewState.clockSeconds);
  paintHeroCourier(ctx, camera, viewState.hero, viewState.clockSeconds);
}
