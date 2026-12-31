// The Sky family's tags. This file is the same in all four sites (skyadsai.com, app., sign., analytics.): change it in all of them.
// One Google Tag Manager container holds every tag (the Meta pixel, Google Analytics, Google Ads). The site only loads the
// container after a yes, and tells it what happened: a lead (contact: only the mail program was opened), a sign-up, a purchase.
// Nothing about the person is sent.

import { GTM_ID } from "./sky-tags-id";

export type SkySite = "site" | "app" | "sign" | "analytics";
export type Conversion = "lead" | "contact" | "sign_up" | "purchase";
export interface ConversionDetails {
  /** What was paid, before VAT, in whole units of the currency. */
  value?: number;
  currency?: string;
  /** What was bought: a plan or a pack. */
  item?: string;
  /** The order. The same order is never counted twice in this browser. */
  id?: string;
}

/** Only the real address of each site; a preview, a test, a customer's own domain and localhost stay clean. `closed`: pages whose address opens something. */
const SITES: Record<SkySite, { hosts: string[]; closed: string[] }> = {
  site: { hosts: ["skyadsai.com", "www.skyadsai.com"], closed: [] },
  app: {
    hosts: ["app.skyadsai.com"],
    closed: ["approve", "share", "r", "t", "intake", "contract", "portal", "confirm", "connect-ai", "admin"],
  },
  sign: {
    hosts: ["sign.skyadsai.com"],
    closed: ["sign", "c", "connect", "accept-invite", "admin", "api"],
  },
  analytics: {
    hosts: ["analytics.skyadsai.com"],
    closed: ["share", "r", "t", "print", "api", "portal", "oauth", "dev", "admin"],
  },
};
/** The page a payment comes back to: the one place where the order may stand in the address. */
const RETURNS = /^\/(billing\/return|settings\/billing)\/?$/;
const RETURN_KEYS = ["order", "plan", "status"];
const KEYS =
  /^(utm_[a-z_]+|gclid|gbraid|wbraid|gad_source|gad_campaignid|fbclid|msclkid|ttclid|kind|lang|view|tab|gtm_debug)$/;
const AN_ID =
  /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22,}|[0-9a-f]{24,}|(?=[^-]*\d)[^-]{20,})$/i;

const CHOICE = "sky-tags";
const WAITING = "sky-tags-waiting";
const COUNTED = "sky-tags-counted";
const DAY = 86_400_000;

/** May a tag see this address? Not when it names a record, carries a key, or opens a page to whoever holds it. */
export function mayTrack(site: SkySite, path: string, search = "", hash = ""): boolean {
  let parts: string[];
  try {
    parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return false;
  }
  if (SITES[site].closed.includes(parts[0] ?? "")) return false;
  if (parts.some((part) => AN_ID.test(part) || part.includes("@"))) return false;
  if (hash.includes("=")) return false;
  const back = RETURNS.test(path);
  return [...new URLSearchParams(search).keys()].every(
    (key) => KEYS.test(key) || (back && RETURN_KEYS.includes(key)),
  );
}

interface TagWindow extends Window {
  dataLayer?: unknown[];
  fbq?: (...args: unknown[]) => void;
}
interface Waiting extends ConversionDetails {
  name: Conversion;
  id: string;
  at: number;
}

let site: SkySite | null = null;
let agreed: () => boolean = () => choice() === true;
let loaded = false;
let refused = false;
let lastPath: string | null = null;

/** Is this the real site, with a container to load? Everything below is silent when it is not. */
export function tagsLive(which: SkySite): boolean {
  return typeof window !== "undefined" && isLiveHost(which, window.location.hostname);
}
export const isLiveHost = (which: SkySite, host: string): boolean =>
  !!GTM_ID && SITES[which].hosts.includes(host);
const here = (which: SkySite) =>
  mayTrack(which, window.location.pathname, window.location.search, window.location.hash);
/** Someone came by a full load from a page that is closed to tags: its address is still in the referrer, so this page stays clean too. */
function cameFromClosed(which: SkySite): boolean {
  try {
    const from = new URL(document.referrer);
    return from.hostname === window.location.hostname && !mayTrack(which, from.pathname, from.search);
  } catch {
    return false;
  }
}

/** The visitor's answer, one for all the sites: true, false, or null when nobody asked yet. */
export function choice(): boolean | null {
  const value = document.cookie.match(/(?:^|; )sky-tags=(yes|no)/)?.[1];
  return value ? value === "yes" : null;
}
/** Is it time to ask? */
export const mustAsk = (which: SkySite): boolean => tagsLive(which) && choice() === null && here(which);
export function choose(yes: boolean): void {
  document.cookie = `${CHOICE}=${yes ? "yes" : "no"}; domain=.skyadsai.com; path=/; max-age=${180 * 86_400}; samesite=lax; secure`;
  if (yes) tagsPage();
  else stopTags();
}

/** A no after a yes: whatever is already on the page is told to stop, and its cookies go. */
export function stopTags(): void {
  forget(WAITING);
  if (!loaded) return;
  refused = true;
  gtag("consent", "update", consent("denied"));
  (window as TagWindow).fbq?.("consent", "revoke");
  for (const each of document.cookie.split("; ")) {
    const name = each.split("=")[0] ?? "";
    if (/^(_fbp|_fbc|_ga|_gid|_gcl)/.test(name))
      for (const domain of ["; domain=.skyadsai.com", ""])
        document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

/** Once on every site. `allowed` is for a site that keeps the answer in its own way. */
export function startTags(which: SkySite, allowed?: () => boolean): void {
  if (!tagsLive(which)) return;
  site = which;
  if (allowed) agreed = allowed;
  tagsPage();
}

/** On every change of address, and right after a yes. */
export function tagsPage(): void {
  if (!site || !agreed() || !here(site)) return;
  if (!loaded) {
    if (cameFromClosed(site)) return;
    load();
  } else if (refused) {
    refused = false;
    gtag("consent", "update", consent("granted"));
    (window as TagWindow).fbq?.("consent", "grant");
  }
  const path = window.location.pathname;
  if (path !== lastPath) {
    lastPath = path;
    push({ event: "sky_page_view", sky_site: site, sky_path: path });
  }
  sendWaiting();
}

/**
 * Something that is worth an ad happened. It is counted at once, or on the next page that a tag may see: right after a sign-up
 * the browser is often on its way to another page. It waits for a day at most, in this tab only.
 */
export function conversion(which: SkySite, name: Conversion, details: ConversionDetails = {}): void {
  if (!tagsLive(which)) return;
  if (details.id && read<string>(COUNTED, localStore).includes(`${name}:${details.id}`)) return;
  const id = details.id ?? newId();
  const waiting = read<Waiting>(WAITING, tabStore);
  if (waiting.some((each) => each.name === name && each.id === id)) return;
  write(WAITING, [...waiting, { ...details, name, id, at: Date.now() }], tabStore);
  tagsPage();
}

function sendWaiting(): void {
  const waiting = read<Waiting>(WAITING, tabStore);
  if (!waiting.length) return;
  forget(WAITING);
  for (const each of waiting) {
    if (Date.now() - each.at > DAY) continue;
    const key = `${each.name}:${each.id}`;
    const counted = read<string>(COUNTED, localStore);
    if (counted.includes(key)) continue;
    write(COUNTED, [...counted, key].slice(-50), localStore);
    push({
      event: `sky_${each.name}`,
      sky_site: site,
      sky_event_id: key,
      sky_value: each.value,
      sky_currency: each.value === undefined ? undefined : (each.currency ?? "USD"),
      sky_item: each.item,
      sky_order: each.name === "purchase" ? each.id : undefined,
    });
  }
}

function load(): void {
  loaded = true;
  gtag("consent", "default", consent("granted"));
  push({ "gtm.start": Date.now(), event: "gtm.js" });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(tag);
}
const consent = (state: "granted" | "denied") => ({
  ad_storage: state,
  ad_user_data: state,
  ad_personalization: state,
  analytics_storage: state,
});
function push(entry: unknown): void {
  const w = window as TagWindow;
  (w.dataLayer ??= []).push(entry);
}
/** Google reads consent only from an `arguments` object, not from an array. */
function gtag(..._args: unknown[]): void {
  // eslint-disable-next-line prefer-rest-params
  push(arguments);
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
const tabStore = () => window.sessionStorage;
const localStore = () => window.localStorage;
/** Storage that is switched off in the browser only means that nothing waits. */
function read<T>(key: string, store: () => Storage): T[] {
  try {
    const value: unknown = JSON.parse(store().getItem(key) ?? "[]");
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
}
function write(key: string, value: unknown[], store: () => Storage): void {
  try {
    store().setItem(key, JSON.stringify(value));
  } catch {
    /* see read */
  }
}
function forget(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    /* see read */
  }
}
