const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const TEAL = { light: "#0B4A4F", dark: "#083A3F" }, INK = "#FFF3DC", SOFT = "#FFF3DCCC", DEEP = "#0A3438";

// DRAWINGS. Each garment stands in a box of 100 x 130, its hook over the rail at the top.
// A part is [path, fill] or [path, line color, line width, dash].
const PATHS = new Map();
const steps = s => { if (!PATHS.has(s)) PATHS.set(s, s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/-?[\d.]+/g) || []).map((v, i) => Math.round(v / (i % 2 ? 130 : 100) * 1000) / 1000)])); return PATHS.get(s); };
const dot = (x, y, r) => `M${x - r} ${y}C${x - r} ${y - r * 1.33} ${x + r} ${y - r * 1.33} ${x + r} ${y}C${x + r} ${y + r * 1.33} ${x - r} ${y + r * 1.33} ${x - r} ${y}Z`;
const dots = (r, ...at) => at.map(([x, y]) => dot(x, y, r)).join("");
const HOOK = ["M50 21L50 15C50 11 57 11 57 6C57 0.5 45 0.5 45 6", "#F3E2BD", 2.4];
const WOOD = [["M50 17L17 32M50 17L83 32", "#B87440", 5], HOOK];
const CLIPS = [["M20 23L80 23", "#B87440", 5], HOOK, ["M27 20L35 20L35 32L27 32ZM65 20L73 20L73 32L65 32Z", "#F3E2BD"]];
const SLEEVED = "M37 22C28 25 20 27 15 33C9 42 6 70 4 104L17 107C19 88 22 72 26 62L26 118C42 122 58 122 74 118L74 62C78 72 81 88 83 107L96 104C94 70 91 42 85 33C80 27 72 25 63 22C58 31 42 31 37 22Z";
const LONG = "M36 21C27 24 19 27 14 33C8 42 5 68 3 98L17 101C19 86 22 72 25 64L20 124C40 129 60 129 80 124L75 64C78 72 81 86 83 101L97 98C95 68 92 42 86 33C81 27 73 24 64 21C58 30 42 30 36 21Z";
const SHADE = "M63 32C68 60 68 90 65 120L74 118L74 62C78 72 81 88 83 107L96 104C94 70 91 42 85 33C80 40 78 50 75 58C74 46 70 38 63 32Z";
const LONGSHADE = "M64 32C69 60 70 95 67 126L80 124L75 64C78 72 81 86 83 101L97 98C95 68 92 42 86 33C81 40 78 50 75 60C74 48 71 38 64 32Z";
const NECK = "M37 22C42 31 58 31 63 22C56 19 44 19 37 22Z";
const ART = {
  Coat: [...WOOD, [LONG, "#D8432F"], [LONGSHADE, "#00000024"], [NECK, "#7E1F1A"],
    ["M50 40L50 126M25 64L24 78M75 64L76 78", "#8E241C", 1.6],
    ["M36 21C31 28 30 38 34 46L50 58L42 30ZM64 21C69 28 70 38 66 46L50 58L58 30Z", "#F26A4F"], ["M36 21C31 28 30 38 34 46L50 58L66 46C70 38 69 28 64 21", "#8E241C", 1.4],
    ["M23.5 78L76.5 78L77 86L23 86Z", "#8E241C"], ["M45 76L56 76L56 88L45 88Z", "#F7C94B", 2.4],
    ["M27 97L43 97L42 104L27 104ZM57 97L73 97L73 104L58 104Z", "#F26A4F"], ["M4 90L17 93L17 101L3 98ZM96 90L83 93L83 101L97 98Z", "#8E241C"],
    [dots(2.6, [44, 66], [56, 66], [44, 94], [56, 94], [44, 110], [56, 110]), "#FFE3A1"]],
  Raincoat: [...WOOD, ["M33 25C32 12 42 13 50 13C58 13 68 12 67 25C62 38 38 38 33 25Z", "#D99A12"], [LONG, "#F8C62F"], [LONGSHADE, "#A8650038"],
    ["M36 21C40 34 60 34 64 21C68 28 62 42 50 43C38 42 32 28 36 21Z", "#FFDD6B"], ["M36 21C40 34 60 34 64 21", "#B87808", 1.6],
    ["M47 43L55 43L56 127L46 127Z", "#FFDD6B"], ["M47 43L46 127M55 43L56 127", "#C98A10", 1.2],
    ["M25 90L42 90L42 97L25 98ZM60 90L75 90L76 98L60 97Z", "#E0A31A"], ["M25 98L24 113L41 114L42 97M60 97L60 114L77 113L76 98", "#C98A10", 1.4],
    ["M22 119C40 124 60 124 78 119M5 91L17 94M95 91L83 94", "#FFF3DC", 2.2],
    ["M43 54L58 54M43 70L58 70M43 86L58 86M43 102L58 102", "#7A4A1E", 2.6], ["M39 30L38 48M61 30L62 48", "#FFF3DC", 1.6], [dots(2.2, [38, 49], [62, 49]), "#D8432F"]],
  Jacket: [...WOOD, [SLEEVED, "#E5873A"], [SHADE, "#00000022"], [NECK, "#8A4312"],
    ["M33 40L33 108M40 42L40 116M60 42L60 116M67 40L67 108M12 50L9 92M88 50L91 92M17 44L14 92M83 44L86 92", "#F7A65A", 1.3],
    ["M50 36L50 120", "#7A3C12", 3], ["M50 38L50 119", "#FFE3A1", 1.6, [1.5, 1.5]],
    ["M37 21C29 24 28 34 33 41C38 45 45 42 49 37C44 33 39 28 37 21ZM63 21C71 24 72 34 67 41C62 45 55 42 51 37C56 33 61 28 63 21Z", "#FFF0D2"], [dots(1.3, [34, 32], [38, 37], [43, 38], [66, 32], [62, 37], [57, 38]), "#E3C793"],
    ["M29 62L45 62L45 66L37 71L29 66ZM55 62L71 62L71 66L63 71L55 66Z", "#B95F1E"], [dots(1.5, [37, 67], [63, 67]), "#FFE3A1"],
    ["M30 88L43 82M70 88L57 82", "#7A3C12", 2.2],
    ["M26 110C42 114 58 114 74 110L74 118C58 122 42 122 26 118ZM4.6 96L17.6 99L17 107L4 104ZM95.4 96L82.4 99L83 107L96 104Z", "#8A4312"]],
  Sweater: [...WOOD, [SLEEVED, "#F8E4BC"], [SHADE, "#8A5A2026"], [NECK, "#C79A5B"],
    ["M20 44C40 53 60 53 80 44L78 58C60 65 40 65 22 58Z", "#D8432F"], ["M23 48L28 54L33 50L38 56L43 51L48 57L53 51L58 57L63 50L68 55L73 49L77 53", "#FFF3DC", 1.8],
    [dots(1.5, [29, 40], [37, 43], [45, 45], [55, 45], [63, 43], [71, 40], [30, 66], [40, 68], [50, 69], [60, 68], [70, 66]), "#1C8C87"],
    ["M26 78C42 82 58 82 74 78M26 84C42 88 58 88 74 84", "#F2B632", 2], ["M32 91L35 96L32 101L29 96ZM44 93L47 98L44 103L41 98ZM56 93L59 98L56 103L53 98ZM68 91L71 96L68 101L65 96Z", "#D8432F"],
    ["M7 74L20 77M6.5 80L19 83M93 74L80 77M93.5 80L81 83", "#F2B632", 2],
    ["M36 22C41 34 59 34 64 22", "#D8432F", 4.5], ["M26 110C42 114 58 114 74 110L74 118C58 122 42 122 26 118ZM4.6 96L17.6 99L17 107L4 104ZM95.4 96L82.4 99L83 107L96 104Z", "#D8432F"],
    ["M31 112L31 119M37 113L37 120M43 114L43 121M50 114L50 121M57 114L57 121M63 113L63 120M69 112L69 119", "#A82C1E", 1.3]],
  Shirt: [...WOOD, [SLEEVED, "#8CCBEA"],
    ["M32 32L32 119M41 34L41 120M59 34L59 120M68 32L68 119M28 60L72 60M28 74L72 74M28 88L72 88M28 102L72 102M11 60L22 63M9 78L18 80M89 60L78 63M91 78L82 80", "#FFF3DC", 2.4],
    ["M36 32L36 120M64 32L64 120M27 67L73 67M27 81L73 81M27 95L73 95M27 109L73 109", "#3F8FC4", 1.2], [SHADE, "#0A3C6428"], [NECK, "#2F6E9E"],
    ["M46.5 34L53.5 34L53.5 121L46.5 121Z", "#BDE4F5"], ["M37 21L31 31L42 41L50 32ZM63 21L69 31L58 41L50 32Z", "#E4F5FB"], ["M37 21L31 31L42 41L50 32L58 41L69 31L63 21", "#3F8FC4", 1.2],
    ["M58 56L71 56L71 69L64.5 73L58 69Z", "#BDE4F5"], ["M58 60L71 60", "#3F8FC4", 1.2], ["M5 96L17.6 99L17 107L4 104ZM95 96L82.4 99L83 107L96 104Z", "#E4F5FB"],
    [dots(1.7, [50, 46], [50, 60], [50, 74], [50, 88], [50, 102], [50, 114]), "#D8432F"]],
  "T-shirt": [...WOOD, ["M37 22C27 25 19 28 14 34L2 58L20 67L26 58L25 116C42 121 58 121 75 116L74 58L80 67L98 58L86 34C81 28 73 25 63 22C58 33 42 33 37 22Z", "#F0654A"],
    ["M26 56C42 60 58 60 74 56L74 63C58 67 42 67 26 63ZM26 71C42 75 58 75 74 71L74.5 78C58 82 42 82 25.5 78ZM25.5 86C42 90 58 90 74.5 86L75 93C58 97 42 97 25 93ZM25 101C42 105 58 105 75 101L75 108C58 112 42 112 25 108ZM9 44L26 53L23 58L6 50ZM91 44L74 53L77 58L94 50Z", "#FFF0D2"],
    ["M64 30C69 60 69 90 66 118L75 116L74 58L80 67L98 58L86 34C81 42 78 48 74 55C73 44 70 36 64 30Z", "#00000020"], [NECK, "#9C3322"], ["M37 22C42 33 58 33 63 22", "#FFF0D2", 3],
    ["M3.5 55L21.5 64M96.5 55L78.5 64M25 113C42 118 58 118 75 113", "#A83A27", 1.2, [2, 1.6]],
    [dot(63, 48, 5.5), "#F7C94B"], ["M63 37L63 39M63 57L63 59M53 48L55 48M71 48L73 48M56 41L57.4 42.4M70 41L68.6 42.4", "#F7C94B", 1.6]],
  Jeans: [["M25 28L75 28L83 122C75 125 64 126 57 125L50 64L43 125C36 126 25 125 17 122Z", "#3F74C4"], ["M62 40C68 70 71 98 72 125L83 122L75 28L64 28Z", "#0A1E5030"], ["M35 48C31 74 29 96 28 112M64 52C67 74 69 96 70 112", "#7FAAE6", 3],
    ["M25 28L75 28L76 37L24 37Z", "#2C5597"], ["M50 37L50 60M50 60C55 58 57 50 57 37M24.5 41C30 52 36 50 38 37M75.5 41C70 52 64 50 62 37M25 44L18 118M75 44L82 118", "#F7B94B", 1.2, [2.2, 1.6]],
    ["M31 27L31 38M42 27L42 38M58 27L58 38M69 27L69 38", "#7FAAE6", 2.4], [dot(50, 32.5, 2.4), "#F7C94B"],
    ["M23 78L38 77L39 92L24 94Z", "#D8432F"], ["M27 80L27 92M32 80L32 92M36 79L36 91M24 84L38 83M24 89L38 88", "#FFE3A1", 1], ["M22.5 77.5L38.5 76.5L39.5 92.5L23.5 94.5Z", "#FFF3DC", 1.3, [2, 1.6]],
    ["M17.6 114C26 117 36 118 44 117L43 125C36 126 25 125 17 122ZM82.4 114C74 117 64 118 56 117L57 125C64 126 75 125 83 122Z", "#A9C8F0"], ...CLIPS],
  Shorts: [["M23 28L77 28L88 92C78 97 64 98 55 96L50 62L45 96C36 98 22 97 12 92Z", "#F2A93B"], ["M64 28C70 50 73 74 74 97C80 96 85 94 88 92L77 28Z", "#8A4A0028"],
    [dots(3.4, [29, 52], [24, 70], [37, 64], [33, 84], [64, 50], [73, 60], [63, 72], [77, 80], [66, 89]), "#FFF3DC"], [dots(1.5, [29, 52], [24, 70], [37, 64], [33, 84], [64, 50], [73, 60], [63, 72], [77, 80], [66, 89]), "#D8432F"],
    ["M31 44L36 42M42 76L38 78M58 60L62 62M76 70L72 71M22 80L19 82", "#1C8C87", 2.6],
    ["M23 28L77 28L78.5 37L21.5 37Z", "#D07F1C"], ["M28 29L28 36M34 29L34 36M40 29L40 36M60 29L60 36M66 29L66 36M72 29L72 36", "#8F530C", 1.2], ["M47 35L41 54M53 35L58 56", "#FFF3DC", 2.2], [dots(1.8, [41, 55], [58, 57]), "#D8432F"],
    ["M13 87C24 92 36 93 45.5 91M87 87C76 92 64 93 54.5 91", "#8F530C", 1.2, [2.2, 1.6]], ...CLIPS],
  Scarf: [...WOOD, ["M54 21C62 24 70 27 76 30L74 98L55 98Z", "#B3301F"], ["M55 44L75 44L75 54L55 54ZM55 68L74.6 68L74.4 78L55 78Z", "#D99A12"], ["M57 98L57 107M62 98L62 108M67 98L67 108M72 98L72 107", "#D99A12", 2.4],
    ["M24 30C32 24 42 20 50 20C56 20 60 22 62 25C54 30 50 34 50 40L49 114L25 114Z", "#E4573D"], ["M24.2 42L50 42L50 52L24.3 52ZM24.4 66L49.7 66L49.6 76L24.6 76ZM24.8 90L49.4 90L49.3 100L24.9 100Z", "#F7C94B"], ["M24.3 54L50 54L50 57L24.3 57ZM24.6 78L49.6 78L49.6 81L24.6 81ZM24.9 102L49.2 102L49.2 105L24.9 105Z", "#FFF3DC"],
    ["M30 28L30 113M37 24L37 113M44 22L44 113", "#0000001C", 1.2], ["M27 114L26 125M32.5 114L32 126M38 114L38 126M43.5 114L44 126M48 114L49 125", "#F7C94B", 2.6]],
  Beanie: [HOOK, [dot(50, 30, 11), "#FFF3DC"], ["M42 26L46 30M50 21L50 26M58 26L54 30M44 36L48 33M57 36L53 33", "#DCC294", 1.6],
    ["M18 88C16 56 32 40 50 40C68 40 84 56 82 88Z", "#F2B632"], ["M62 42C74 50 78 68 76 88L82 88C84 62 74 46 62 42Z", "#8A4A0030"], ["M31 50C26 62 25 74 26 86M41 43C37 58 36 72 37 86M50 41L50 86M59 43C63 58 64 72 63 86M69 50C74 62 75 74 74 86", "#C98412", 1.8],
    ["M19 70L25 64L31 70L37 64L43 70L50 64L57 70L63 64L69 70L75 64L81 70", "#D8432F", 3], ["M15 84C38 89 62 89 85 84L86 101C62 107 38 107 14 101Z", "#D8432F"], ["M22 87L22 102M29 88L29 103M36 89L36 104M43 89L43 104M50 89L50 105M57 89L57 104M64 89L64 104M71 88L71 103M78 87L78 102", "#96271B", 1.6]],
  Gloves: [["M50 18C30 24 28 34 28 44M50 18C70 24 72 34 72 44", "#FFF3DC", 1.8], HOOK,
    ["M17 56L41 56L43 90C43 110 16 110 14 90ZM41 68C50 66 53 74 49 80L42 88ZM59 56L83 56L86 90C84 110 57 110 57 90ZM59 68C50 66 47 74 51 80L58 88Z", "#F0839B"], ["M34 56L41 56L43 90C43 98 39 103 34 105C38 90 37 72 34 56ZM76 56L83 56L86 90C85 98 81 103 76 105C80 90 79 72 76 56Z", "#7A183026"],
    ["M15 42L43 42L42 58L16 58ZM57 42L85 42L84 58L58 58Z", "#FFF0D2"], ["M20 43L20 57M25 43L25 57M30 43L30 57M35 43L35 57M39 43L39 57M61 43L61 57M65 43L65 57M70 43L70 57M75 43L75 57M80 43L80 57", "#DDBB86", 1.4],
    ["M28 73L28 93M19.5 78L36.5 88M36.5 78L19.5 88M72 73L72 93M63.5 78L80.5 88M80.5 78L63.5 88", "#FFF3DC", 2.2]],
  Umbrella: [["M50 30L50 14C50 1 66 1 66 13L66 18", "#B87440", 5], ["M50 24L34 40C30 66 38 92 47 116L53 116C62 92 70 66 66 40Z", "#D94F86"], ["M50 24L44 42C42 68 45 94 49 116L51 116C55 94 58 68 56 42Z", "#F27BA6"], ["M58 32L66 40C70 66 62 92 53 116L52 116C60 90 62 62 58 32Z", "#4A0A2A30"],
    [dots(2.6, [50, 46], [50, 62], [50, 78], [50, 94], [38, 50], [40, 66], [43, 82], [62, 50], [60, 66], [57, 82]), "#FFF3DC"], ["M34 40C38 46 42 46 44 42C47 47 53 47 56 42C58 46 62 46 66 40", "#8E2553", 1.6],
    ["M36 73C44 78 56 78 64 73L63 79C56 84 44 84 37 79Z", "#F7C94B"], [dot(50, 79.5, 2.2), "#8E2553"], ["M50 114L50 125", "#F3E2BD", 2.6]],
  "Sun hat": [HOOK, ["M50 20L50 34", "#F3E2BD", 2.4], [dot(50, 76, 46), "#F1CE84"],
    [dots(39, [50, 76]) + dots(32, [50, 76]), "#CF9C48", 1.4, [4, 2]], [dot(50, 76, 27), "#D8432F"], [dot(50, 75, 22), "#F8DC9C"], [dots(16, [50, 75]) + dots(9, [50, 75]), "#CF9C48", 1.3, [3, 2]],
    ["M70 92L88 108L78 110L76 120L64 98Z", "#D8432F"], [dots(4, [27, 90], [33, 99], [23, 81]), "#FFF3DC"], [dots(1.7, [27, 90], [33, 99], [23, 81]), "#F2A93B"]],
  Empty: [["M50 18L14 36L86 36Z", "#B87440", 5], HOOK],
};
const garment = (name, w, x, y) => ZStack({ align: "topLeading", width: w, height: w * 1.3, offset: { x, y } }, ART[name].map(([d, c, lw, dash]) =>
  Path({ d: steps(d), width: w, height: w * 1.3, ...(lw ? { stroke: c, lineWidth: Math.round(lw * w) / 100, lineCap: "round", ...(dash ? { dash: dash.map(v => v * w / 100) } : {}) } : { fill: c }) })));
// The rail from edge to edge, and the garments on it: `pitch` apart, each over the middle of its words.
const rail = (names, W, x0, room, w, y) => { const pitch = room / names.length; return [
  Rectangle({ fill: "#C98B4E", width: W, height: 8, offset: { x: 0, y: y + w * 0.05 - 4 } }), Rectangle({ fill: "#EBB678", width: W, height: 2, offset: { x: 0, y: y + w * 0.05 - 3 } }),
  names.map((n, i) => garment(n, w, x0 + pitch * (i + 0.5) - w / 2, y))]; };

// WHAT TO WEAR. All sums are in °C. Each piece has the hours of the day (until 9 in the evening) in which it is needed.
const END = 21;
const isSnow = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const localHour = (at, w) => new Date(at + w.off).getUTCHours();
const localDay = (at, w) => Math.floor((at + w.off) / 86400000);
const clock = (h, ctx, unit = true) => ctx.units.hours === 24 ? String(h).padStart(2, "0") + (unit ? ":00" : "") : (h % 12 || 12) + (unit ? (h < 12 ? "am" : "pm") : "");
const span = (hours, all, live, ctx, rests = false) => {   // rests: a piece that is needed early and late says when it can come off
  const a = hours[0], b = hours[hours.length - 1] + 1, first = all[0], last = all[all.length - 1] + 1;
  const off = rests ? all.filter(h => h > a && h < b && !hours.includes(h)) : [];
  if (off.length > 1 && off[off.length - 1] - off[0] === off.length - 1) return "Off " + clock(off[0], ctx, false) + "–" + clock(off[off.length - 1] + 1, ctx, false);
  if (a === first && b === last) return !live || first <= 11 ? "All day" : first >= 17 ? "Tonight" : "Till " + clock(END, ctx);
  if (live && a === first) return "Till " + clock(b, ctx);
  if (live && b === last) return "From " + clock(a, ctx);
  return clock(a, ctx, ctx.units.hours === 12 && (a < 12) !== (b < 12)) + "–" + clock(b, ctx, ctx.units.hours === 12);
};
const stepC = ctx => (ctx.units.temperature === "fahrenheit" ? 5 / 3 : 2);
const degrees = (c, ctx) => { const f = ctx.units.temperature === "fahrenheit"; return (Math.round(f ? c * 1.8 + 32 : c) || 0) + (f ? "°F" : "°C"); };
const dayPlan = (ctx, ahead) => {   // ahead 0: the rest of today, or tomorrow once the evening has come. 1: the day after that
  const w = ctx.state.w; if (!w) return null;
  const now = localHour(ctx.now, w), late = now >= END - 1, day = localDay(ctx.now, w) + (late ? 1 : 0) + ahead, live = !late && !ahead && now >= 5;
  const hrs = w.hours.map(([at, feels, prob, mm, code, uv]) => ({ day: localDay(at, w), h: localHour(at, w), feels, a: feels - ctx.state.tune * stepC(ctx), wet: prob >= 55 || (prob >= 35 && mm >= 0.2), snow: isSnow(code), uv }))
    .filter(x => x.day === day && x.h < END && x.h >= (live ? now : 7));
  if (!hrs.length) return null;
  const all = hrs.map(x => x.h), lo = Math.min(...hrs.map(x => x.a)), hi = Math.max(...hrs.map(x => x.a)), rain = hrs.some(x => x.wet && !x.snow), items = [];
  const add = (name, when) => { const on = hrs.filter(when).map(x => x.h); if (on.length) items.push({ name, when: span(on, all, live, ctx, true), full: on.length === all.length }); return on.length === all.length; };
  if (lo < 5) add("Coat", x => x.a < 9); else if (rain && lo < 20) add("Raincoat", x => x.wet || x.a < 15); else add("Jacket", x => x.a < 15);
  const knit = add("Sweater", x => x.a < 11);
  if (rain && (lo < 5 || lo >= 20)) add("Umbrella", x => x.wet);
  if (!knit) add(hi >= 18 ? "T-shirt" : "Shirt", () => true);
  add(hi >= 23 && lo >= 17 ? "Shorts" : "Jeans", () => true);
  add("Sun hat", x => x.uv >= 6);
  add("Scarf", x => x.a < 4); add("Beanie", x => x.a < 2); add("Gloves", x => x.a < -1);
  const wet = hrs.filter(x => x.wet), low = s => s.replace(/^[A-Z]/, c => c.toLowerCase());
  return { items, live, at: all[0], feels: degrees(hrs[0].feels, ctx), note: wet.length ? (wet.some(x => x.snow) ? "Snow " : "Rain ") + low(span(wet.map(x => x.h), all, live, ctx)) : "Staying dry",
    title: late || ahead ? (late ? ahead + 1 : ahead) === 1 ? "Tomorrow" : new Intl.DateTimeFormat(ctx.locale, { weekday: "long", timeZone: "UTC" }).format(new Date(day * 86400000)) : ctx.state.place || "Here" };
};
const missing = ctx => (ctx.state.err === "city" ? "City not found" : ctx.loadError || ctx.state.err ? "No weather yet" : "Finding you");
const listed = items => items.map((x, i) => (i ? x.name.toLowerCase() : x.name)).join(", ");

const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: weight === "regular" ? SOFT : INK, lineLimit: 1, ...o });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const tuned = ctx => Math.abs(ctx.state.tune) * (ctx.units.temperature === "fahrenheit" ? 3 : 2) + "° " + (ctx.state.tune > 0 ? "warmer" : "lighter");
const tuneKey = (label, by, ctx, o) => !ctx.state.w ? Spacer({ height: o.height }) : Button({ action: "tune", args: { by }, hidden: Math.abs(ctx.state.tune + by) > 3, maxWidth: "infinity" },
  Text(label, { weight: "semibold", color: DEEP, lineLimit: 1, maxWidth: "infinity", background: INK, clip: "capsule", ...o }));
const names = (items, room) => !items[0].when ? Spacer({ height: 38 }) : HStack({ spacing: 0, width: room, height: 38 }, items.map(x => VStack({ spacing: 6, width: room / items.length }, t(x.name, 13, "semibold"), t(x.when, 13))));
const stage = (ctx, art, ...words) => ZStack({ align: "topLeading", fullBleed: true, padding: 0, containerBackground: { linear: [TEAL, TEAL] }, tint: INK, color: INK, design: "rounded", ...FULL },
  ZStack({ align: "topLeading", label: "Clothes on a rail", ...FULL, frameAlign: "topLeading" }, art), words);
const also = items => t(items.length ? "Also " + items.map(x => x.name.toLowerCase() + " " + x.when.toLowerCase()).join(", ") : " ", 13, "regular", { height: 16, lineLimit: 1, minScale: 0.8, ...LEFT });

widget = {
  layout: 2,
  settings: { location: { title: "Location", type: "text", default: "", reload: true } },
  perSettings: ["w", "place", "err"],
  initialState: { w: null, place: "", err: "", tune: 0 },
  refreshMinutes: 30,
  async load(ctx) {
    const s = ctx.state, typed = String(settingsOf(ctx).location ?? "").trim();
    let here;
    if (typed) {
      const find = async name => { const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&format=json&name=" + encodeURIComponent(name)); if (!r.ok) throw new Error("HTTP " + r.status + " for the city"); return (await r.json()).results?.[0]; };
      let hit = await find(typed);
      const parts = typed.split(/\s+/);
      if (!hit && !typed.includes(",") && parts.length > 1) hit = (await Promise.all([1, 2].filter(n => parts.length > n).map(n => find(parts.slice(0, -n).join(" ") + ", " + parts.slice(-n).join(" "))))).find(Boolean);
      if (!hit) { s.w = null; s.place = ""; s.err = "city"; return; }
      here = { latitude: hit.latitude, longitude: hit.longitude, name: [hit.name, ["US", "CA", "AU"].includes(hit.country_code) ? hit.admin1 : hit.country].filter(Boolean).join(", ") };
    } else {
      try { here = await location.current({ maxAge: 600, place: true }); } catch (e) { if (!s.w) throw e; s.w = null; s.place = ""; s.err = "location"; return; }
      here = { latitude: here.latitude, longitude: here.longitude, name: here.place?.city ?? here.place?.name ?? "" };
    }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&hourly=apparent_temperature,precipitation_probability,precipitation,weather_code,uv_index&forecast_days=3&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for the forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json(), h = d.hourly;
    s.w = { off: (d.utc_offset_seconds || 0) * 1000, hours: h.time.map((at, i) => [at * 1000, h.apparent_temperature[i], h.precipitation_probability?.[i] ?? 0, h.precipitation?.[i] ?? 0, h.weather_code?.[i] ?? 0, h.uv_index?.[i] ?? 0]).filter(x => x[1] != null) };
    s.place = here.name; s.err = "";
  },
  actions: { tune(ctx, { by }) { ctx.state.tune = Math.max(-3, Math.min(3, ctx.state.tune + by)); } },
  leftOut: { small: ["tune"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / 3600000) * 3600000; return [0, 1, 2, 3].map(i => ({ at: next + i * 3600000, state: {} })); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, p = dayPlan(ctx, 0), room = W - 40;
    const spare = n => Array.from({ length: n }, () => ({ name: "Empty", when: "" }));
    if (f === "small") {
      const two = p ? p.items.slice(0, 2) : spare(2);
      return stage(ctx, rail(two.map(x => x.name), W, 12, W - 24, 75, 3),
        VStack({ align: "leading", spacing: 6, padding: 20, ...FULL }, Spacer({ minLength: 0 }), t(p ? "Feels " + p.feels : missing(ctx), 15, "bold", { minScale: 0.87, ...LEFT }), p ? t(listed(two), 13, "regular", { minScale: 0.8, ...LEFT }) : null));
    }
    if (f === "medium") {
      const three = p ? p.items.slice(0, 3) : spare(3), side = 88, left = room - side - 10;
      return stage(ctx, rail(three.map(x => x.name), W, 20, left, 78, 3), HStack({ align: "bottom", spacing: 10, padding: 20, ...FULL },
        VStack({ spacing: 0, width: left }, Spacer({ minLength: 0 }), p ? names(three, left) : t(missing(ctx), 15, "semibold")),
        VStack({ align: "leading", spacing: 0, width: side }, t(p ? "Feels " + p.feels : " ", 15, "bold", { height: 20, minScale: 0.87, contentTransition: "numericText", accentable: true, ...LEFT }),
          Spacer({ height: 6 }), t(ctx.state.tune ? "Set " + tuned(ctx) : p ? (p.live ? p.title : "at " + clock(p.at, ctx)) : " ", 13, "regular", { height: 16, minScale: 0.8, ...LEFT }), Spacer({ minLength: 0 }),
          tuneKey("Too cold", 1, ctx, { font: 13, height: 32 }), Spacer({ height: 8 }), tuneKey("Too warm", -1, ctx, { font: 13, height: 32 }))));
    }
    // One day: its words over the rail, room for the clothes, then the name and the hours of each piece. 256 tall from the top margin.
    const head = (q, big) => !q ? VStack({ height: 58, ...LEFT, frameAlign: "topLeading" }, t(missing(ctx), 28, "bold", LEFT)) : VStack({ spacing: 6, height: 58 },
      HStack({ align: "baseline", spacing: 8 }, t("Feels " + q.feels, big, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8, ...LEFT }), ctx.state.tune && q === p ? t("Set " + tuned(ctx), 15, "semibold", { fixedSize: true }) : null),
      HStack({ spacing: 8 }, t(q.note, 15, "regular", { fixedSize: true }), t(q.live ? q.title : q.title + ", " + clock(q.at, ctx), 15, "semibold", { minScale: 0.8, maxWidth: "infinity", frameAlign: "trailing" })));
    const day = (q, big) => { const four = q ? q.items.slice(0, 4) : spare(4); return VStack({ spacing: 0, width: 302 }, head(q, big), Spacer({ height: 141 }), names(four, 302), Spacer({ height: 6 }), also(q ? q.items.slice(4) : [])); };
    const keys = HStack({ spacing: 8, margin: { horizontal: -4 } }, tuneKey("Too cold", 1, ctx, { font: 15, height: 40 }), tuneKey("Too warm", -1, ctx, { font: 15, height: 40 }));
    const hang = (q, x0, w, y, width = W) => rail((q ? q.items.slice(0, 4) : spare(4)).map(x => x.name), width, x0, 302, w, y), side = (W - 302) / 2;
    if (f === "extraWide") { const q = dayPlan(ctx, 1), x = W - 322;
      return stage(ctx, [hang(p, 20, 104, 82), hang(q, x, 104, 82).slice(2)], HStack({ align: "top", spacing: 0, padding: 20, ...FULL }, VStack({ spacing: 0, width: 302 }, day(p, 28), Spacer({ minLength: 0 }), keys), Spacer({ minLength: 0 }), day(q, 28))); }
    if (f === "extraLarge") { const q = dayPlan(ctx, 1), next = q ? q.items.slice(0, 4) : spare(4);
      return stage(ctx, [hang(p, side, 104, 82), hang(q, side, 88, 374)], VStack({ spacing: 0, padding: 20, ...FULL }, day(p, 28), Spacer({ height: 10 }), keys, Spacer({ minLength: 0 }),
        HStack({ spacing: 8, width: 302 }, t(q ? q.title : "Tomorrow", 17, "semibold", LEFT), t(q ? q.note : "", 15, "regular", { fixedSize: true })), Spacer({ height: 130 }), names(next, 302))); }
    return stage(ctx, hang(p, side, 104, 82), VStack({ spacing: 0, padding: 20, ...FULL }, day(p, 28), Spacer({ minLength: 0 }), keys));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const p = dayPlan(ctx, 0); return VStack({ spacing: 0 }, Text("Feels", { font: 13, color: "secondary" }), Text(p ? p.feels : "–", { font: 17, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const p = dayPlan(ctx, 0); return VStack({ align: "leading", spacing: 0, ...LEFT }, Text(p ? listed(p.items.slice(0, 2)) : "What to wear", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
      Text(p ? "Feels " + p.feels : missing(ctx), { font: 15, lineLimit: 1 }), p ? Text(p.note, { font: 15, color: "secondary", lineLimit: 1 }) : null); },
    inline: ctx => { const p = dayPlan(ctx, 0); return Text(p ? p.items[0].name + ", feels " + p.feels : "What to wear"); },
  },
};
