// Sunspire Vale world map: three districts, one river, five landmarks.
export const VALE_WIDTH = 3600;
export const VALE_HEIGHT = 2400;

export function makeSeededRandom(seedValue) {
  let stateBits = seedValue >>> 0;
  const nextUnit = () => {
    stateBits = (stateBits * 1664525 + 1013904223) >>> 0;
    return stateBits / 4294967296;
  };
  return nextUnit;
}

export const DISTRICTS = [
  { name: "Pine Highlands", x: 0, y: 0, w: 3600, h: 820, ground: "#79c98b", meadow: "#93d99e" },
  { name: "Amber Market", x: 0, y: 820, w: 3600, h: 760, ground: "#f2c879", meadow: "#f7d894" },
  { name: "Teal Harbor", x: 0, y: 1580, w: 3600, h: 820, ground: "#7fd1c0", meadow: "#9adccb" }
];

export const LANDMARKS = [
  { id: "spire", label: "SUNSPIRE TOWER", x: 1800, y: 430, kind: "spire", tint: "#ffcf4d" },
  { id: "windmill", label: "WINDMILL", x: 620, y: 520, kind: "windmill", tint: "#fff3d6" },
  { id: "dome", label: "MARKET DOME", x: 1150, y: 1180, kind: "dome", tint: "#ff8a5c" },
  { id: "gate", label: "VALE GATE", x: 2860, y: 1120, kind: "gate", tint: "#c9b8ff" },
  { id: "lighthouse", label: "LIGHTHOUSE", x: 3050, y: 1960, kind: "lighthouse", tint: "#ff5d73" },
  { id: "harbor", label: "HARBOR PIER", x: 760, y: 2050, kind: "pier", tint: "#4dc9ff" }
];

export const ROAD_ROUTE = [
  [760, 2050], [980, 1680], [1150, 1180], [1500, 980], [1800, 620],
  [1800, 430], [2260, 700], [2860, 1120], [3000, 1560], [3050, 1960]
];

export function buildValeWorld() {
  const randomUnit = makeSeededRandom(20261224);
  const pineTrees = [];
  for (let treeIndex = 0; treeIndex < 150; treeIndex += 1) {
    pineTrees.push({
      x: 90 + randomUnit() * 3420,
      y: 90 + randomUnit() * 660,
      size: 34 + randomUnit() * 30
    });
  }
  const marketStalls = [];
  for (let stallIndex = 0; stallIndex < 34; stallIndex += 1) {
    marketStalls.push({
      x: 240 + randomUnit() * 3120,
      y: 900 + randomUnit() * 580,
      huePick: Math.floor(randomUnit() * 4)
    });
  }
  const harborBoats = [];
  for (let boatIndex = 0; boatIndex < 16; boatIndex += 1) {
    harborBoats.push({
      x: 220 + randomUnit() * 3160,
      y: 2140 + randomUnit() * 180,
      sailPick: Math.floor(randomUnit() * 3)
    });
  }
  const sunShards = [];
  for (let shardIndex = 0; shardIndex < 24; shardIndex += 1) {
    sunShards.push({
      x: 260 + randomUnit() * 3080,
      y: 260 + randomUnit() * 1880,
      taken: false
    });
  }
  const stoneBlocks = [];
  for (let blockIndex = 0; blockIndex < 26; blockIndex += 1) {
    stoneBlocks.push({
      x: 200 + randomUnit() * 3200,
      y: 240 + randomUnit() * 1920,
      w: 70 + randomUnit() * 70,
      h: 46 + randomUnit() * 40
    });
  }
  return { pineTrees, marketStalls, harborBoats, sunShards, stoneBlocks };
}

export function riverCenterY(worldX) {
  return 1580 + Math.sin(worldX / 520) * 70;
}

export function isOnBridge(worldX, worldY) {
  const nearWestBridge = Math.abs(worldX - 1010) < 95 && Math.abs(worldY - riverCenterY(worldX)) < 130;
  const nearEastBridge = Math.abs(worldX - 2990) < 95 && Math.abs(worldY - riverCenterY(worldX)) < 130;
  return nearWestBridge || nearEastBridge;
}

export function isInRiver(worldX, worldY) {
  const inWaterBand = Math.abs(worldY - riverCenterY(worldX)) < 78;
  return inWaterBand && !isOnBridge(worldX, worldY);
}
