const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const P = (light, dark) => ({ light, dark });
const GROUND = P("#FFFFFF", "#1C1614"), PEACH = P("#FBE3D6", "#4A2B1F"), TERRA = P("#A8401F", "#F2A587"), ON_TERRA = P("#FFFFFF", "#2B1D17"), WELL = P("#F5ECE7", "#362924"), INK = P("#2B1D17", "#FBEFE8"), GRAY = P("#2B1D17C4", "#FBEFE8C4");
const DAY = 86400000, OLD = 2 * DAY + 3600000;   // the task runs once a day: 2 missed runs make the news old
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: weight === "regular" ? GRAY : INK, lineLimit: 1, ...o });

// The filter. "Other" holds each product that has no key of its own (Duet, Tag, Managed Agents, Security, Science).
const FILTERS = [["All", "All", "All products", "All, selected"], ["Claude", "Claude", "Claude", "Claude, selected"], ["Claude Code", "Code", "Claude Code", "Code, selected"], ["Claude Platform", "Platform", "Claude Platform", "Platform, selected"], ["Other", "Other", "Other products", "Other, selected"]];
const has = (x, f) => { const own = x.products.split(", "); return f === "All" || (f === "Other" ? own.some(p => !FILTERS.some(([key]) => key === p)) : own.includes(f)); };
const text = v => (typeof v === "string" ? v.trim() : "");
const view = s => {   // what the filter lets through, which of it is new, and the story for the card
  const shown = s.items.filter(x => has(x, s.filter)), fresh = shown.filter(x => !s.seen.includes(x.url)), pool = fresh.length ? fresh : shown;
  return { shown, fresh, top: pool.find(x => x.url === s.topUrl) ?? pool[0] ?? null };
};
const sayDay = (x, ctx) => { const d = new Date(x.day + "T12:00:00Z"); return isNaN(d) ? "" : new Intl.DateTimeFormat(ctx.locale, { month: "short", day: "numeric", timeZone: "UTC" }).format(d); };
const isOld = ctx => ctx.state.at > 0 && ctx.now - ctx.state.at >= OLD;
const asOf = ctx => "As of " + new Intl.DateTimeFormat(ctx.locale, { month: "short", day: "numeric", timeZone: ctx.timeZone }).format(new Date(ctx.state.at));
const open = (x, o, ...kids) => (x && x.url.startsWith("https://") ? Link(x.url, VStack(o, kids)) : VStack(o, kids));
const pick = (x, max) => (x.title.length <= max ? x.title : x.short);
const key = (label, action, args, o = {}) => Button({ action, args }, Text(label, { font: 13, weight: "semibold", color: ON_TERRA, background: TERRA, lineLimit: 1, height: 32, padding: { horizontal: 12 }, clip: "capsule", ...o }));
const quiet = (label, action, args, o = {}) => key(label, action, args, { color: TERRA, background: WELL, ...o });

widget = {
  layout: 2,
  initialState: { at: 0, items: [], topUrl: "", seen: [], undo: null, filter: "All" },
  refreshMinutes: 60,
  // The iPhone puts the newest data.json into the storage under "data", and then runs load().
  async load(ctx) {
    const d = storage.get("data", null), s = ctx.state, at = d && typeof d.at === "string" ? Date.parse(d.at) : NaN;
    s.at = isNaN(at) ? 0 : at;
    s.topUrl = d ? text(d.topUrl) : "";
    s.items = (d && Array.isArray(d.items) ? d.items : []).filter(x => x && text(x.title)).slice(0, 20)
      .map(x => ({ title: text(x.title), short: text(x.short) || text(x.title), products: text(x.products), day: text(x.day), summary: text(x.summary), url: text(x.url) }));
    if (s.items.length) s.seen = s.seen.filter(u => s.items.some(x => x.url === u));
  },
  actions: {
    seen(ctx, args) { const s = ctx.state, now = args?.url ? [args.url] : view(s).fresh.map(x => x.url); s.undo = s.seen; s.seen = [...new Set([...s.seen, ...now])]; },
    undo(ctx) { if (ctx.state.undo) { ctx.state.seen = ctx.state.undo; ctx.state.undo = null; } },
    filter(ctx, args) { const s = ctx.state; s.filter = args?.to ?? FILTERS[(FILTERS.findIndex(([k]) => k === s.filter) + 1) % FILTERS.length][0]; },
  },
  leftOut: { small: ["filter"] },
  timeline(ctx) { return ctx.state.at ? [{ at: ctx.state.at + OLD, state: {} }] : []; },
  render(ctx) {
    const s = ctx.state, f = ctx.family, W = ctx.width, H = ctx.height, { shown, fresh, top } = view(s), chosen = FILTERS.find(([k]) => k === s.filter) ?? FILTERS[0];
    const none = !s.at ? "News is on its way" : s.items.length ? "Nothing here yet" : "Nothing new";
    const count = fresh.length ? fresh.length + " new" : s.items.length ? "All seen" : " ";
    const root = { fullBleed: true, spacing: 0, align: "leading", padding: 16, containerBackground: { linear: [GROUND, GROUND] }, tint: TERRA, color: INK, ...FULL };
    const card = { align: "leading", spacing: 6, padding: 12, background: PEACH, cornerRadius: "concentric", maxWidth: "infinity", frameAlign: "topLeading" };
    const maker = top ? top.products.split(", ")[0].replace(/^Claude (?=.)/, "") : "";
    const stamp = isOld(ctx) ? asOf(ctx) : top ? [maker, sayDay(top, ctx)].filter(Boolean).join(" · ") : "";
    const nameLine = HStack({ spacing: 8, height: 18, maxWidth: "infinity" }, t("Claude Changelog", 15, "semibold", { color: TERRA, fixedSize: true }), t(stamp, 15, "regular", { minScale: 0.75, maxWidth: "infinity", frameAlign: "trailing" }));
    const mark = (label, args, o) => (fresh.length ? key(label, "seen", args, o) : s.undo && shown.length ? quiet("Undo", "undo", {}, o) : null);
    const headline = (words, font, o) => t(words, font, "bold", { accentable: true, minScale: 0.85, ...LEFT, frameAlign: "topLeading", ...o });

    // Small is the peach card itself: the whole widget has its color.
    if (f === "small") return VStack({ ...root, padding: 20, spacing: 4, containerBackground: { linear: [PEACH, PEACH] } }, t("Claude Changelog", 13, "regular", { color: TERRA, minScale: 0.9, ...LEFT }), headline(top ? top.short : none, 15, { lineLimit: 3 }),
      Spacer({ minLength: 0 }), HStack({ spacing: 6, height: 32 }, t(isOld(ctx) ? asOf(ctx) : count, 13, "regular", { lineLimit: 2, minScale: 0.8, ...LEFT }), mark("Seen", { url: top?.url }, { width: 58, padding: 0, margin: { trailing: -4 } })));

    // Medium turns the pages of the card, 1 story a page, the top story first.
    const dot = x => Circle({ fill: TERRA, width: 8, height: 8, hidden: s.seen.includes(x.url), label: "New" }), by = x => [x.products.replace(/, Claude /g, ", "), sayDay(x, ctx)].filter(Boolean).join(" · ");
    if (f === "medium") return VStack({ ...root, spacing: 8 },
      VStack({ ...card, ...FULL, spacing: 0, padding: { horizontal: 12, bottom: 8 } }, shown.length
        ? List({ id: "card-" + s.filter, spacing: 0 }, Header({ height: 32 }, t("Claude Changelog", 15, "semibold", { color: TERRA, ...LEFT })), [top, ...shown.filter(x => x !== top)].map(x => open(x, { height: 46, ...LEFT },
          HStack({ spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 6, ...LEFT }, headline(x.short, 15), t(by(x), 15, "regular", { minScale: 0.85, ...LEFT })), dot(x)))))
        : [t("Claude Changelog", 15, "semibold", { color: TERRA, height: 32 }), headline(none, 17, {})]),
      HStack({ spacing: 8, height: 36, padding: { leading: 4 } }, t(isOld(ctx) ? asOf(ctx) : count, 15, "semibold", { minScale: 0.75, ...LEFT }), s.items.length ? quiet(chosen[2], "filter", {}, { width: 124, height: 36, padding: 0 }) : null, mark("Mark seen", {}, { width: 88, height: 36, padding: 0 })));

    const xl = f === "extraLarge", wide = f === "extraWide";
    const chips = HStack({ spacing: 0, height: 32, maxWidth: "infinity" }, FILTERS.map(([k, label, , picked], i) => { const on = k === s.filter; return [i ? Spacer({ minLength: 4 }) : null,
      (on ? key : quiet)(label, "filter", { to: k }, { padding: { horizontal: 9 }, fixedSize: true, label: on ? picked : label, ...(on ? { border: { color: INK, width: 2 } } : {}) })]; }));
    const rest = shown.filter(x => x !== top), rows = rest.length ? rest : shown, rh = xl ? 35.5 : wide ? 50 : 36;
    const row = x => { const title = t(x.short, 13, s.seen.includes(x.url) ? "regular" : "semibold", { color: INK, minScale: 0.85, ...LEFT }); return open(x, { height: rh, ...LEFT }, HStack({ spacing: 8, ...LEFT },
      wide ? VStack({ align: "leading", spacing: 6, ...LEFT }, title, t(by(x), 13, "regular", { minScale: 0.8, ...LEFT })) : [title, t(sayDay(x, ctx), 13, "regular", { fixedSize: true })], dot(x))); };
    const head = Header({ height: 32, spacing: 8 }, t(fresh.length ? count : "All seen", 17, "semibold", { minScale: 0.75, contentTransition: "numericText", ...LEFT }), mark("Mark seen", {}, { width: 88, padding: 0, minScale: 0.85 }));
    const list = VStack({ padding: { horizontal: 4 }, ...FULL }, shown.length ? List({ id: "news-" + s.filter, spacing: 0 }, head, rows.map(row)) : VStack({ spacing: 6, ...FULL }, t(none, 17, "semibold"), t(s.items.length ? "No recent stories for this filter" : "The next check is tomorrow morning", 13)));

    if (wide) return HStack({ ...root, align: "top", spacing: 24 },
      open(top, { ...card, padding: 20, spacing: 12, width: 343, maxHeight: "infinity" }, nameLine, headline(top ? top.title : none, 28, { lineLimit: 5 }), t(top ? top.summary : "", 17, "regular", { lineLimit: 6, lineGap: 3, ...LEFT })),
      VStack({ spacing: 8, ...FULL }, chips, list));
    const main = open(top, { ...card, height: xl ? 156 : 102 }, nameLine, headline(top ? pick(top, 42) : none, 20, { lineLimit: 2, height: 50 }), xl ? t(top ? top.summary : "", 15, "regular", { lineLimit: 3, minScale: 0.85, ...LEFT }) : null);
    return VStack({ ...root, spacing: 8 }, main, chips, list);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = view(ctx.state).fresh.length; return VStack({ spacing: 0 }, Text(String(n), { font: 20, weight: "bold", lineLimit: 1, minScale: 0.6 }), Text("new", { font: 13, color: "secondary" })); },
    rectangular: ctx => { const { fresh, top } = view(ctx.state); return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(fresh.length ? "Claude, " + fresh.length + " new" : "Claude Changelog", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
      Text(fresh.length ? top.short : "All caught up", { font: 15, lineLimit: 2, minScale: 0.85, textAlign: "leading" })); },
    inline: ctx => { const n = view(ctx.state).fresh.length; return Text(n ? "Claude: " + n + " new" : "Claude: all caught up"); },
  },
};
