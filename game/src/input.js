// Keyboard and mouse input. The game reads a small input state object each
// step: jump and slide are edge-triggered, so holding a key does not
// queue jumps. Mouse and touch: a click jumps, a press-and-hold slides.
export class Input {
  constructor(canvas, callbacks) {
    this.jumpPressed = false;
    this.slideHeld = false;
    this.callbacks = callbacks;
    this.keys = new Set();
    window.addEventListener('keydown', (event) => this.onKeyDown(event));
    window.addEventListener('keyup', (event) => this.onKeyUp(event));
    canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    window.addEventListener('pointerup', () => this.onPointerUp());
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  onKeyDown(event) {
    if (event.repeat) return;
    this.keys.add(event.code);
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      event.preventDefault();
      this.jumpPressed = true;
      this.callbacks.onJumpPress();
    }
    if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      event.preventDefault();
      this.slideHeld = true;
    }
    if (event.code === 'KeyP') this.callbacks.onPause();
    if (event.code === 'KeyM') this.callbacks.onMute();
    if (event.code === 'KeyR') this.callbacks.onRestart();
    if (event.code === 'Enter') this.callbacks.onJumpPress();
  }

  onKeyUp(event) {
    this.keys.delete(event.code);
    if (event.code === 'ArrowDown' || event.code === 'KeyS') this.slideHeld = false;
  }

  onPointerDown(event) {
    // A right-click (or long hold) slides; a normal click jumps.
    if (event.button === 2) {
      this.slideHeld = true;
      return;
    }
    this.jumpPressed = true;
    this.callbacks.onJumpPress();
  }

  onPointerUp() {
    this.slideHeld = false;
  }

  /** Read and clear the edge-triggered jump for this step. */
  takeJump() {
    const jump = this.jumpPressed;
    this.jumpPressed = false;
    return jump;
  }

  get slide() {
    return this.slideHeld;
  }
}
