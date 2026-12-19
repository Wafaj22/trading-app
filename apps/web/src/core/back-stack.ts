/** Close handlers of open sheets, newest last; the hardware back button closes the top one. */
const stack: (() => void)[] = [];

export const backStack = {
  push(close: () => void): () => void {
    stack.push(close);
    return () => {
      const i = stack.lastIndexOf(close);
      if (i !== -1) stack.splice(i, 1);
    };
  },
  /** Closes the newest open sheet; false when none is open. */
  closeTop(): boolean {
    const close = stack.at(-1);
    if (!close) return false;
    close();
    return true;
  },
};
