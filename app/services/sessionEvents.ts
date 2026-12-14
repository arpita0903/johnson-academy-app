/**
 * Lets the HTTP layer tell the UI that the server ended the session
 * (e.g. the account was deactivated), without importing any UI code.
 */
type SessionEndedListener = (message: string) => void;

const listeners = new Set<SessionEndedListener>();
let pendingMessage: string | null = null;

export const subscribeToSessionEnded = (listener: SessionEndedListener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const notifySessionEnded = (message: string): void => {
  pendingMessage = message;
  listeners.forEach((listener) => listener(message));
};

/** Message to show once on the login screen after a session ended; cleared when read. */
export const consumeSessionEndedMessage = (): string | null => {
  const message = pendingMessage;
  pendingMessage = null;
  return message;
};
