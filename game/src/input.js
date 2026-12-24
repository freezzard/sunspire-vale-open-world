// Keyboard, pointer and touch steering for the vale courier.
export function createValeInput(canvasElement) {
  const heldKeys = new Set();
  const pointerSteer = { active: false, x: 0, y: 0 };
  const touchSteer = { x: 0, y: 0 };
  const pressedOnce = new Set();

  window.addEventListener("keydown", (keyEvent) => {
    const keyName = keyEvent.key.toLowerCase();
    heldKeys.add(keyName);
    pressedOnce.add(keyName);
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(keyName)) {
      keyEvent.preventDefault();
    }
  });
  window.addEventListener("keyup", (keyEvent) => {
    heldKeys.delete(keyEvent.key.toLowerCase());
  });
  canvasElement.addEventListener("pointerdown", (pointerEvent) => {
    pointerSteer.active = true;
    pointerSteer.x = pointerEvent.offsetX;
    pointerSteer.y = pointerEvent.offsetY;
    pressedOnce.add("pointer");
  });
  canvasElement.addEventListener("pointermove", (pointerEvent) => {
    pointerSteer.x = pointerEvent.offsetX;
    pointerSteer.y = pointerEvent.offsetY;
  });
  window.addEventListener("pointerup", () => {
    pointerSteer.active = false;
  });

  const touchBindings = [
    ["touch-north", 0, -1], ["touch-south", 0, 1],
    ["touch-west", -1, 0], ["touch-east", 1, 0]
  ];
  for (const [buttonId, steerX, steerY] of touchBindings) {
    const touchButton = document.getElementById(buttonId);
    if (touchButton) {
      touchButton.addEventListener("pointerdown", () => {
        touchSteer.x = steerX;
        touchSteer.y = steerY;
      });
      touchButton.addEventListener("pointerup", () => {
        touchSteer.x = 0;
        touchSteer.y = 0;
      });
    }
  }
  const cartButton = document.getElementById("touch-cart");
  if (cartButton) {
    cartButton.addEventListener("pointerdown", () => pressedOnce.add(" "));
  }

  function readSteerVector(heroScreenX, heroScreenY) {
    let steerX = touchSteer.x;
    let steerY = touchSteer.y;
    if (heldKeys.has("a") || heldKeys.has("arrowleft")) {
      steerX -= 1;
    }
    if (heldKeys.has("d") || heldKeys.has("arrowright")) {
      steerX += 1;
    }
    if (heldKeys.has("w") || heldKeys.has("arrowup")) {
      steerY -= 1;
    }
    if (heldKeys.has("s") || heldKeys.has("arrowdown")) {
      steerY += 1;
    }
    if (pointerSteer.active) {
      const canvasScale = 1280 / canvasElement.clientWidth;
      const pointerDeltaX = pointerSteer.x * canvasScale - heroScreenX;
      const pointerDeltaY = pointerSteer.y * canvasScale - heroScreenY;
      const pointerDistance = Math.hypot(pointerDeltaX, pointerDeltaY);
      if (pointerDistance > 36) {
        steerX = pointerDeltaX / pointerDistance;
        steerY = pointerDeltaY / pointerDistance;
      }
    }
    const steerLength = Math.hypot(steerX, steerY);
    let unitSteer = { x: 0, y: 0 };
    if (steerLength > 0.01) {
      unitSteer = { x: steerX / steerLength, y: steerY / steerLength };
    }
    return unitSteer;
  }

  function consumePress(keyName) {
    const wasPressed = pressedOnce.has(keyName);
    pressedOnce.delete(keyName);
    return wasPressed;
  }

  return { readSteerVector, consumePress };
}
