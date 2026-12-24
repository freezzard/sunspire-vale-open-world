// Courier quest chain: pick up a parcel, cross the vale, deliver it.
export const QUEST_CHAIN = [
  { giver: "HARBOR PIER", parcel: "Brass Compass", fromX: 760, fromY: 2050, toLabel: "MARKET DOME", toX: 1150, toY: 1180, reward: 120 },
  { giver: "MARKET DOME", parcel: "Spice Crate", fromX: 1150, fromY: 1180, toLabel: "SUNSPIRE TOWER", toX: 1800, toY: 520, reward: 160 },
  { giver: "SUNSPIRE TOWER", parcel: "Star Chart", fromX: 1800, fromY: 520, toLabel: "WINDMILL", toX: 620, toY: 620, reward: 180 },
  { giver: "WINDMILL", parcel: "Flour Sack", fromX: 620, fromY: 620, toLabel: "VALE GATE", toX: 2860, toY: 1210, reward: 220 },
  { giver: "VALE GATE", parcel: "Gate Key", fromX: 2860, fromY: 1210, toLabel: "LIGHTHOUSE", toX: 3050, toY: 2050, reward: 260 },
  { giver: "LIGHTHOUSE", parcel: "Sun Lantern", fromX: 3050, fromY: 2050, toLabel: "SUNSPIRE TOWER", toX: 1800, toY: 520, reward: 340 }
];

export function questTargetPoint(questState) {
  const activeQuest = QUEST_CHAIN[questState.questIndex];
  let targetPoint = { x: activeQuest.toX, y: activeQuest.toY, label: activeQuest.toLabel };
  if (!questState.carryingParcel) {
    targetPoint = { x: activeQuest.fromX, y: activeQuest.fromY, label: activeQuest.giver };
  }
  return targetPoint;
}

export function questBannerText(questState) {
  const activeQuest = QUEST_CHAIN[questState.questIndex];
  let bannerText = "DELIVER " + activeQuest.parcel.toUpperCase() + " → " + activeQuest.toLabel;
  if (!questState.carryingParcel) {
    bannerText = "PICK UP " + activeQuest.parcel.toUpperCase() + " AT " + activeQuest.giver;
  }
  return bannerText;
}

export function advanceQuestOnArrival(questState, heroX, heroY) {
  const targetPoint = questTargetPoint(questState);
  const arrivalDistance = Math.hypot(heroX - targetPoint.x, heroY - targetPoint.y);
  let eventText = "";
  if (arrivalDistance < 110 && !questState.carryingParcel) {
    questState.carryingParcel = true;
    eventText = "PARCEL ON BOARD! +" + QUEST_CHAIN[questState.questIndex].parcel;
  }
  if (arrivalDistance < 110 && questState.carryingParcel && eventText === "") {
    questState.score += QUEST_CHAIN[questState.questIndex].reward;
    eventText = "DELIVERED! +" + QUEST_CHAIN[questState.questIndex].reward + " GOLD";
    questState.carryingParcel = false;
    questState.questIndex += 1;
    if (questState.questIndex >= QUEST_CHAIN.length) {
      questState.phase = "won";
    }
  }
  return eventText;
}
