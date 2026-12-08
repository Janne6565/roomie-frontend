/**
 * The interactions that are timed as Faro user actions.
 *
 * A closed list rather than free text: an action name is a query key in Grafana, and
 * "apartment.create" and "apartment-create" would silently be two actions with half the data
 * each. Deliberately short: only the flows where "how long did that take, and which requests
 * did it set off" is worth asking.
 *
 * Only the NAME leaves the browser. Faro records no element text and no input values for an
 * action, so an apartment name or a typed e-mail never rides along. Only collected at the
 * FULL level.
 */
export type UserActionName =
  | "apartment.create"
  | "apartment.delete"
  /** Creating the invite link in the share dialog. */
  | "share.create-link"
  /** Joining an apartment from an invite link. */
  | "invite.accept"
  /** The e-mail form on the welcome page, sign-in and register alike. */
  | "auth.submit";

/** The attribute Faro's UserActionInstrumentation listens for. */
export const USER_ACTION_ATTRIBUTE = "data-faro-user-action-name";
