// Fills in the card from Firestore and card.config.mjs. Run: node tools/build.mjs
//
// Writes: the "card:" regions in index.html and 404.html, the contact file (.vcf) and img/qr.svg.
// Phones never talk to Firestore. They get plain files, so the page opens instantly.
// If anything is wrong it stops before writing, so a failed run leaves the card as it was.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import config from "../card.config.mjs";
import { qrcode } from "./vendor/qrcode.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const VCF = "sean-kristian-anderson.vcf";
const read = (file) => readFileSync(join(ROOT, file), "utf8");

function stop(message) {
  console.error(`\nNothing was changed. ${message}\n`);
  process.exit(1);
}

// ---- Firestore -------------------------------------------------------------------------------

function projectId() {
  for (const file of [".env.local", ".env"]) {
    if (existsSync(join(ROOT, file))) process.loadEnvFile(join(ROOT, file));
  }
  const id = process.env.VITE_FIREBASE_PROJECT_ID?.trim();
  if (!id) stop("VITE_FIREBASE_PROJECT_ID is missing. Put your portfolio's .env file in this folder.");
  return id;
}

/** Firestore's typed JSON ({ stringValue: "x" }) as plain values. */
function plain(value) {
  if ("mapValue" in value) return fields(value.mapValue.fields);
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(plain);
  if ("integerValue" in value) return Number(value.integerValue);
  return Object.values(value)[0];
}
const fields = (map = {}) => Object.fromEntries(Object.entries(map).map(([key, value]) => [key, plain(value)]));

async function firestore(base, path, body) {
  let response;
  try {
    response = await fetch(base + path, body && { method: "POST", body: JSON.stringify(body) });
  } catch (error) {
    stop(`Couldn't reach Firestore (${error.cause?.code ?? error.message}). Check your connection.`);
  }
  if (!response.ok) stop(`Firestore answered ${response.status} for ${path}. Check the project ID in .env.`);
  return response.json();
}

async function fetchFacts() {
  const base = `https://firestore.googleapis.com/v1/projects/${projectId()}/databases/(default)/documents`;
  const [profileDoc, jobDocs] = await Promise.all([
    firestore(base, "/profile/main"),
    // The security rules reject a jobs query that doesn't filter on `published`.
    firestore(base, ":runQuery", {
      structuredQuery: {
        from: [{ collectionId: "jobs" }],
        where: { fieldFilter: { field: { fieldPath: "published" }, op: "EQUAL", value: { booleanValue: true } } },
      },
    }),
  ]);
  const profile = fields(profileDoc.fields);
  const jobs = jobDocs.filter((row) => row.document).map((row) => fields(row.document.fields));

  // Same rule as the portfolio: the current role has no `end`. If several don't, the newest wins.
  const current = jobs
    .flatMap((job) => (job.roles ?? []).map((role) => ({ ...role, company: job.company })))
    .filter((role) => !role.end?.trim())
    .sort((a, b) => b.start.localeCompare(a.start))[0];
  if (!current?.title || !current.company) stop("Firestore has no published job with a current role (one without `end`).");
  if (!profile.location) stop("profile/main has no location in Firestore.");

  const urls = Object.fromEntries((profile.links ?? []).filter((l) => l.published).map((l) => [l.type, l.url.trim()]));
  return { role: current.title.trim(), company: current.company.trim(), location: profile.location.trim(), urls };
}

// ---- Channels --------------------------------------------------------------------------------

/** +62 821-1732-0004 for Indonesian numbers, plain +digits for the rest. */
function displayPhone(digits) {
  const id = digits.match(/^62(\d{3})(\d{4})(\d{3,5})$/);
  return id ? `+62 ${id[1]}-${id[2]}-${id[3]}` : `+${digits}`;
}
const lastPart = (url) => new URL(url).pathname.split("/").filter(Boolean).pop() ?? "";

// Each takes the Firestore URL and returns the link to use and the handle to show.
const CHANNELS = {
  linkedin: (url) => ({ label: "LinkedIn", href: url, handle: lastPart(url) }),
  instagram: (url) => ({ label: "Instagram", href: url, handle: `@${lastPart(url)}` }),
  github: (url) => ({ label: "GitHub", href: url, handle: lastPart(url) }),
  email: (url) => ({ label: "Email", href: url, handle: url.replace(/^mailto:/i, "").split("?")[0] }),
  whatsapp: (url) => {
    // wa.me takes digits only: no plus sign, spaces or dashes.
    const digits = lastPart(url).replace(/\D/g, "");
    const text = config.whatsappGreeting ? `?text=${encodeURIComponent(config.whatsappGreeting)}` : "";
    return { label: "WhatsApp", href: `https://wa.me/${digits}${text}`, handle: displayPhone(digits), phone: `+${digits}` };
  },
};

function buildChannels(urls) {
  return config.channels.flatMap((type) => {
    if (!CHANNELS[type]) stop(`card.config.mjs lists an unknown channel, "${type}".`);
    if (!urls[type]) {
      console.warn(`Skipped ${type}: it isn't published in Firestore (profile/main, links).`);
      return [];
    }
    if (!/^(https:|mailto:)/i.test(urls[type])) stop(`The ${type} link in Firestore isn't an https: or mailto: address.`);
    return [{ type, ...CHANNELS[type](urls[type]) }];
  });
}

// Brand marks from the portfolio (Simple Icons, CC0). The envelope is drawn for the portfolio.
const ICONS = {
  email: "M3.5 4h17A1.5 1.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18.5v-13A1.5 1.5 0 0 1 3.5 4ZM4 7.1V18h16V7.1l-8 5.6-8-5.6ZM18.2 6H5.8l6.2 4.3L18.2 6Z",
  linkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  instagram: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
  whatsapp: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z",
  github: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
};

// ---- HTML ------------------------------------------------------------------------------------

const html = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Replaces what's between <!-- card:name --> and <!-- /card:name -->, keeping the indentation. */
function fill(page, file, regions) {
  for (const [name, lines] of Object.entries(regions)) {
    const region = new RegExp(`^([ \\t]*)<!-- card:${name} -->[\\s\\S]*?<!-- /card:${name} -->`, "m");
    if (!region.test(page)) stop(`${file} has lost its "card:${name}" comments.`);
    page = page.replace(region, (_, indent) =>
      [`<!-- card:${name} -->`, ...lines, `<!-- /card:${name} -->`].map((line) => indent + line).join("\n"),
    );
  }
  return page;
}

// ---- Contact file (vCard 3.0) ----------------------------------------------------------------

const vtext = (text) => text.replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

/** Lines hold at most 75 bytes. Longer ones continue on the next line after one space. */
function fold(line) {
  const out = [""];
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    if (bytes + size > 75) {
      out.push(" ");
      bytes = 1;
    }
    out[out.length - 1] += char;
    bytes += size;
  }
  return out.join("\r\n");
}

// Keep this short. Every extra line pushes iPhone's "Create New Contact" button further off screen.
function buildVcard(facts, channels, fullName) {
  const get = (type) => channels.find((channel) => channel.type === type);
  const links = [["Portfolio", config.portfolioUrl], ...["linkedin", "instagram"].map((t) => [get(t)?.label, get(t)?.href])];
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${vtext(config.lastName)};${vtext(config.firstName)};;;`,
    `FN:${vtext(fullName)}`,
    `ORG:${vtext(facts.company)}`,
    `TITLE:${vtext(facts.role)}`,
    get("whatsapp") && `TEL;TYPE=CELL,VOICE,PREF:${get("whatsapp").phone}`,
    get("email") && `EMAIL;TYPE=INTERNET,PREF:${get("email").handle}`,
    ...links.filter(([, url]) => url).flatMap(([label, url], i) => [`item${i + 1}.URL:${url}`, `item${i + 1}.X-ABLabel:${label}`]),
    config.photoInContact && `PHOTO;ENCODING=b;TYPE=JPEG:${readFileSync(join(ROOT, "img/photo.jpg")).toString("base64")}`,
    "END:VCARD",
  ];
  return lines.filter(Boolean).map(fold).join("\r\n") + "\r\n";
}

// ---- QR code ---------------------------------------------------------------------------------

function buildQr(url) {
  const make = (level, version = 0) => {
    const qr = qrcode(version, level);
    qr.addData(url);
    qr.make();
    return qr;
  };
  // Strongest error correction that doesn't make the squares any smaller than level M would.
  let qr = make("M");
  const size = qr.getModuleCount();
  for (const level of ["Q", "H"]) {
    const stronger = make(level);
    if (stronger.getModuleCount() === size) qr = stronger;
  }
  const quiet = 4; // The empty border scanners need, in squares.
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!qr.isDark(y, x)) continue;
      let run = 1;
      while (x + run < size && qr.isDark(y, x + run)) run++;
      path += `M${x + quiet} ${y + quiet}h${run}v1h-${run}z`;
      x += run - 1;
    }
  }
  const box = size + quiet * 2;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges">` +
    `<title>${html(url)}</title><path fill="#fff" d="M0 0h${box}v${box}H0z"/><path d="${path}"/></svg>\n`
  );
}

// ---- Build -----------------------------------------------------------------------------------

let site;
try {
  site = new URL(config.siteUrl);
} catch {
  stop("siteUrl in card.config.mjs isn't a web address.");
}
if (site.protocol !== "https:" || !config.siteUrl.endsWith("/")) stop("siteUrl in card.config.mjs must start with https:// and end with /.");

const facts = await fetchFacts();
const channels = buildChannels(facts.urls);
const fullName = `${config.firstName} ${config.lastName}`;
const preview = config.previewText
  .replaceAll("{role}", facts.role)
  .replaceAll("{company}", facts.company)
  .replaceAll("{city}", facts.location.split(",")[0]);

const meta = (key, value, attr = "property") => `<meta ${attr}="${key}" content="${html(value)}">`;
const icon = (type) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${ICONS[type]}"/></svg>`;

const outputs = {
  "index.html": fill(read("index.html"), "index.html", {
    head: [
      `<title>${html(fullName)}</title>`,
      meta("description", preview, "name"),
      `<link rel="canonical" href="${html(site.href)}">`,
      meta("og:type", "website"),
      meta("og:site_name", fullName),
      meta("og:title", fullName),
      meta("og:description", preview),
      meta("og:url", site.href),
      meta("og:image", new URL("img/og.jpg", site).href),
      meta("og:image:width", "1200"),
      meta("og:image:height", "630"),
      meta("og:image:alt", `Portrait photo of ${fullName}`),
      meta("twitter:card", "summary_large_image", "name"),
    ],
    who: [
      `<header>`,
      `  <div class="who">`,
      `    <h1>${html(config.firstName)} <span>${html(config.lastName)}</span></h1>`,
      `    <img class="photo" src="img/photo.jpg" alt="Portrait photo of ${html(fullName)}" width="256" height="256" fetchpriority="high">`,
      `  </div>`,
      `  <p class="now">Now: ${html(facts.role)} at ${html(facts.company)}</p>`,
      `  <p class="city">Based in ${html(facts.location)}</p>`,
      `</header>`,
    ],
    save: [
      `<a class="save" href="${VCF}" download>`,
      `  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="6.5" r="3.5"/><path d="M1.8 17c.5-3.3 3-5 6.2-5s5.7 1.7 6.2 5M16 6v5M13.5 8.5h5"/></svg>`,
      `  Save my contact`,
      `</a>`,
    ],
    channels: [
      `<ul class="channels">`,
      ...channels.map(
        (c) => `  <li><a href="${html(c.href)}">${icon(c.type)}<span><b>${c.label}</b> <i>${html(c.handle)}</i></span></a></li>`,
      ),
      `</ul>`,
      `<a class="portfolio" href="${html(config.portfolioUrl)}">See my portfolio</a>`,
    ],
  }),
  "404.html": fill(read("404.html"), "404.html", {
    home: [`<a href="${html(site.pathname)}">Go to Sean's card</a>`],
  }),
  [VCF]: buildVcard(facts, channels, fullName),
  "img/qr.svg": buildQr(site.href),
};

for (const [file, content] of Object.entries(outputs)) {
  const changed = !existsSync(join(ROOT, file)) || read(file) !== content;
  if (changed) writeFileSync(join(ROOT, file), content);
  console.log(`${changed ? "Updated  " : "No change"}  ${file}`);
}
console.log(`\n${fullName}, ${facts.role} at ${facts.company}, ${facts.location}\n${site.href}`);
