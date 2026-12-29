/** Account-scoped, read-only client. Defaults to OFAPIS_ACCOUNT_ID and OFAPIS_TOKEN. */
export declare class Ofapis {
  constructor(account?: string | number, token?: string);
  profile(): Promise<unknown>;
  notificationCount(): Promise<unknown>;
  lists(): Promise<unknown>;
  subscribers(): Promise<unknown>;
  following(): Promise<unknown>;
}
