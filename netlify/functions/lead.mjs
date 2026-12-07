// Receives a "Book a plumber" request from the website and sends it to Telegram.
//
// Needs two environment variables, set in Netlify (never in this repository):
//   TELEGRAM_BOT_TOKEN  – the token @BotFather gave for the bot
//   TELEGRAM_CHAT_ID    – the chat (person or group) that receives the requests

const MAX = { need: 80, postcode: 12, phone: 25 };
const MIN_FILL_MS = 2500; // humans take longer than this to fill the form

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" }
  });

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function validate(body) {
  const need = clean(body.need, MAX.need) || "Not specified";
  const postcode = clean(body.postcode, MAX.postcode).toUpperCase();
  const phone = clean(body.phone, MAX.phone);
  const digits = phone.replace(/\D/g, "");
  if (!postcode) return { error: "Please enter your postcode." };
  if (!/^[A-Z0-9 ]{2,12}$/.test(postcode)) return { error: "Please check your postcode." };
  if (digits.length < 7 || digits.length > 15 || !/^[+\d][\d\s()-]*$/.test(phone)) {
    return { error: "Please check your phone number." };
  }
  return { need, postcode, phone };
}

export function formatMessage({ need, postcode, phone }, site, now = new Date()) {
  const time = now.toLocaleString("en-GB", {
    timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short",
    hour: "2-digit", minute: "2-digit"
  });
  return [
    "🔧 <b>New call-back request</b>",
    "",
    `<b>Needs:</b> ${esc(need)}`,
    `<b>Postcode:</b> ${esc(postcode)}`,
    `<b>Phone:</b> ${esc(phone)}`,
    "",
    `🕒 ${esc(time)} (London)`,
    `🌐 ${esc(site)}`
  ].join("\n");
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { ok: false, error: "Method not allowed" });

  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { ok: false, error: "Bad request" });
  }

  // Spam traps: a hidden field only bots fill in, and forms sent impossibly fast.
  // Pretend success so bots learn nothing.
  const started = Number(body.started) || 0;
  if (body["bot-field"] || (started && Date.now() - started < MIN_FILL_MS)) {
    return json(200, { ok: true });
  }

  const lead = validate(body);
  if (lead.error) return json(422, { ok: false, error: lead.error });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error("lead: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
    return json(500, { ok: false, error: "Not configured" });
  }

  const site = new URL(req.url).host;
  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatMessage(lead, site),
        parse_mode: "HTML",
        disable_web_page_preview: true
      })
    });
    if (!tg.ok) {
      console.error("lead: Telegram answered", tg.status, (await tg.text()).slice(0, 300));
      return json(502, { ok: false, error: "Could not send" });
    }
  } catch (err) {
    console.error("lead: Telegram request failed", err);
    return json(502, { ok: false, error: "Could not send" });
  }

  return json(200, { ok: true });
};

export const config = { path: "/api/lead" };
