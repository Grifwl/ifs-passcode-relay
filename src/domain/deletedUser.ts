/** How long someone who deletes their data has to wait to use the bot again: the rest of that Ingress First Saturday. */
export const DELETION_BLOCK_HOURS = 24;

/** Thrown instead of creating a user who deleted their data too recently. `bot.ts` turns it into a reply. */
export class DeletedUserError extends Error {
  constructor(readonly hoursLeft: number) {
    super("The user deleted their data recently");
    this.name = "DeletedUserError";
  }
}
