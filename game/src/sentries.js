// Vale sentries patrol the roads with telegraphed sight cones.
export function buildSentryPatrols() {
  return [
    { homeX: 1500, homeY: 980, radiusX: 420, radiusY: 150, phase: 0.4, speed: 0.55 },
    { homeX: 2260, homeY: 760, radiusX: 380, radiusY: 190, phase: 2.1, speed: 0.48 },
    { homeX: 1010, homeY: 1580, radiusX: 260, radiusY: 90, phase: 4.0, speed: 0.62 },
    { homeX: 2860, homeY: 1400, radiusX: 340, radiusY: 170, phase: 1.2, speed: 0.5 },
    { homeX: 760, homeY: 1780, radiusX: 460, radiusY: 120, phase: 5.3, speed: 0.44 }
  ];
}

export function sentryPoseAt(sentryPatrol, clockSeconds) {
  const orbitAngle = sentryPatrol.phase + clockSeconds * sentryPatrol.speed;
  const poseX = sentryPatrol.homeX + Math.cos(orbitAngle) * sentryPatrol.radiusX;
  const poseY = sentryPatrol.homeY + Math.sin(orbitAngle) * sentryPatrol.radiusY;
  const facingAngle = orbitAngle + Math.PI / 2;
  return { x: poseX, y: poseY, facing: facingAngle };
}

export function heroCaughtBySentry(sentryPose, heroX, heroY) {
  const deltaX = heroX - sentryPose.x;
  const deltaY = heroY - sentryPose.y;
  const heroDistance = Math.hypot(deltaX, deltaY);
  const heroAngle = Math.atan2(deltaY, deltaX);
  let angleGap = Math.abs(heroAngle - sentryPose.facing) % (Math.PI * 2);
  if (angleGap > Math.PI) {
    angleGap = Math.PI * 2 - angleGap;
  }
  const insideCone = heroDistance < 300 && angleGap < 0.52;
  const bumpedSentry = heroDistance < 58;
  return insideCone || bumpedSentry;
}
