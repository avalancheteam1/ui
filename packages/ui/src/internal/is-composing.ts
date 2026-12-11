/** True while an IME is composing: Enter then confirms the candidate and must not trigger an action. Takes a React or native keyboard event. */
export function isComposing(event: { keyCode?: number; isComposing?: boolean; nativeEvent?: { isComposing?: boolean } }) {
  return !!(event.nativeEvent?.isComposing ?? event.isComposing) || event.keyCode === 229
}
