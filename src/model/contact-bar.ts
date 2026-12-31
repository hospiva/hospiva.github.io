export interface ContactBar {
  visible: boolean;
  /** The call button. Without it the message button takes the full width. */
  call: boolean;
  /** The line that says when messages are answered. */
  note: boolean;
}

/** The bar of small screens. It never stands beside a contact button of the page and offers no call that nobody takes. */
export const contactBar = (state: {
  /** The first screen has buttons of its own. */
  atStart: boolean;
  primaryButtonsOnScreen: number;
  officeOpen: boolean;
}): ContactBar => ({
  visible: !state.atStart && state.primaryButtonsOnScreen === 0,
  call: state.officeOpen,
  note: !state.officeOpen,
});
