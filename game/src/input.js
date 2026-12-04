// FARLIGHT — keyboard and mouse input. One object owns every key the game
// reads, so the ship, the scanner and the menus never fight over listeners.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    mouse: { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 },
    scanPressed: false,
    anyKeyPressed: false,
  };

  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    input.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (e.key === 'e' || e.key === 'E' || e.key === ' ') input.scanPressed = true;
    input.anyKeyPressed = true;
  };
  const up = (e) => {
    input.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  };
  const move = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - r.left;
    input.mouse.y = e.clientY - r.top;
  };
  const click = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.clickX = e.clientX - r.left;
    input.mouse.clickY = e.clientY - r.top;
    input.mouse.clicked = true;
  };

  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('click', click);

  input.isDown = (...names) => names.some((n) => input.keys.has(n));
  input.consumeScan = () => {
    const v = input.scanPressed;
    input.scanPressed = false;
    return v;
  };
  input.consumeClick = () => {
    const v = input.mouse.clicked;
    input.mouse.clicked = false;
    return v ? { x: input.mouse.clickX, y: input.mouse.clickY } : null;
  };
  return input;
}
