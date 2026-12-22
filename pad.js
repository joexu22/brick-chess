// walk.js loads this on touch. The jump button stays in the safe area opposite the stick.
let button = null;
export function pressed() {
  if (!pointer.touch) { if (button !== null) { destroy(button); button = null; } return false; }
  button ??= spawn({ press: {}, text: "JUMP", style: `position:absolute; right:calc(env(safe-area-inset-right) + min(12vmin, 54px)); bottom:calc(env(safe-area-inset-bottom) + min(16vmin, 72px)); width:min(20vmin, 90px); height:min(20vmin, 90px); display:flex; align-items:center; justify-content:center; font:600 min(4.2vmin, 19px) sans-serif; color:rgba(244,240,222,.95); border-radius:50%; border:1.5px solid rgba(244,240,222,.9); background:rgba(0,0,0,.2); &:active { background:rgba(255,255,255,.45) }` });
  return button.press.pressed;
}
