// What the page tells the scenes: a layer that opens, a letter that grows, a message that goes.
export const talk = new EventTarget();
export const tell = (name: "layer" | "sent" | "wrong", detail?: number) => talk.dispatchEvent(new CustomEvent(name, { detail }));

export const stack = { open: 0, held: false };
/** Opens one layer of the stack. The scene opens the next one by itself until a person chooses. */
export function openLayer(i: number, byHand = false) {
  if (byHand) stack.held = true;
  stack.open = i;
  tell("layer", i);
}

/** How much of the letter is out of the envelope, from 0 to 1. */
export const letter = () => Math.min(1, (document.querySelector<HTMLTextAreaElement>("#message")?.value.length ?? 0) / 80);
