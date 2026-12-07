/** Callbacks can't live in Redux state; the feature that shows an action toast registers one. */
export const toastActions: { retry?: () => void; restore?: () => void; open?: () => void } = {};
