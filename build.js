// Builds the site: reads content/ and writes dist/. No installs needed.
const fs = require("fs"), path = require("path");
const read = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith(".json")).map(f => {
  try { return { slug: f.slice(0, -5), ...JSON.parse(fs.readFileSync(path.join(d, f), "utf8")) }; }
  catch (e) { console.warn("Skipping bad file", f, e.message); return null; }
}).filter(Boolean) : [];
const day = x => String(x || "").slice(0, 10);
fs.rmSync("dist", { recursive: true, force: true });
fs.cpSync("public", "dist", { recursive: true });
fs.mkdirSync("dist/c", { recursive: true });
const chapters = read("content/chapters");
const novels = read("content/novels").map(n => {
  const cs = chapters.filter(c => c.novel === n.slug && c.number != null).sort((a, b) => a.number - b.number);
  cs.forEach(c => fs.writeFileSync(`dist/c/${n.slug}-${c.number}.json`, JSON.stringify({ body: c.body || "" })));
  const add = day(n.added) || "2000-01-01";
  const last = cs.map(c => day(c.date)).sort().pop();
  return {
    id: n.slug, t: n.title || n.slug, au: n.author || "Unknown", tr: n.translator || "redruby",
    st: n.status || "Ongoing", g: n.genres || [], tags: n.tags || [], syn: n.synopsis || "",
    cv: n.cover || "", epub: n.epub || "", feat: !!n.featured, add, up: last || add,
    cn: cs.map(c => c.number), ct: Object.fromEntries(cs.filter(c => c.title).map(c => [c.number, c.title])),
    ch: cs.length ? cs[cs.length - 1].number : 0,
    h: [...n.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)
  };
});
const sp = "content/settings.json";
const settings = fs.existsSync(sp) ? JSON.parse(fs.readFileSync(sp, "utf8")) : {};
fs.writeFileSync("dist/data.json", JSON.stringify({ novels, settings }));
console.log(`Built ${novels.length} novels, ${chapters.length} chapters.`);
