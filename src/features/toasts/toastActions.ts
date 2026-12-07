/** Retry callbacks can't live in Redux state; the feature that shows a retry toast registers one. */
export const toastActions: { retry?: () => void } = {};
