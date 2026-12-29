// Server-side only. Never put an API token in a browser bundle.
const base = "https://api.ofapis.com/api/public/v1/accounts/";
export class Ofapis {
  #token;
  #url;
  constructor(account = process.env.OFAPIS_ACCOUNT_ID, token = process.env.OFAPIS_TOKEN) {
    if (!/^[1-9][0-9]{0,18}$/.test(account) || BigInt(account) > 9223372036854775807n ||
        (typeof account === "number" && !Number.isSafeInteger(account))) throw new Error("Invalid account ID");
    if (!token || /\s/.test(token)) throw new Error("Invalid token");
    this.#url = base + account + "/";
    this.#token = token;
  }
  async #read(route) {
    const res = await fetch(this.#url + route, {
      headers: { Authorization: "Bearer " + this.#token, Accept: "application/json" },
      redirect: "manual", signal: AbortSignal.timeout(15000)
    });
    if (!res.ok) throw Object.assign(new Error("ofapis HTTP " + res.status), { status: res.status });
    const body = await res.json();
    if (!body || !Object.hasOwn(body, "data")) throw new Error("Unexpected ofapis response");
    return body.data;
  }
  profile() { return this.#read("me"); }
  notificationCount() { return this.#read("notifications/count"); }
  lists() { return this.#read("lists"); }
  subscribers() { return this.#read("subscribers"); }
  following() { return this.#read("following"); }
}
