// Checks data/family.js for mistakes. Run from the repository's top folder: node tools/check.mjs
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const window = {};
vm.runInNewContext(readFileSync("data/family.js", "utf8"), { window });
const { people, photos, records = [], histories = [], featured = [], family, cover, email } = window.FAMILY;
const problems = [];
const yearIn = date => Number(String(date ?? "").match(/\d{4}/)?.[0]);
const ids = new Set(people.map(p => p.id));

for (const list of [people, photos, records, histories]) {
  const seen = new Set();
  for (const { id } of list) {
    if (!/^[a-z0-9-]+$/.test(id ?? "")) problems.push(`"${id}": use only a-z, 0-9 and - in an id`);
    if (seen.has(id)) problems.push(`"${id}" is used twice`);
    seen.add(id);
  }
}
const refs = (owner, field, list = []) => {
  for (const id of list) if (!ids.has(id)) problems.push(`${owner}: ${field} names "${id}", who is not in the list of people`);
};
for (const p of people) {
  refs(p.id, "parents", p.parents);
  refs(p.id, "partners", p.partners);
  for (const id of p.partners ?? []) {
    const q = people.find(x => x.id === id);
    if (q && !q.partners?.includes(p.id)) problems.push(`${p.id} lists ${id} as a partner, but not the other way round`);
  }
  if (p.private && (p.born || p.died || p.facts)) problems.push(`${p.id} is private, so leave out dates and facts: this file is public`);
  if (!p.private && !p.died && !(yearIn(p.born) <= new Date().getFullYear() - 70) && !p.partners?.length && !people.some(c => c.parents?.includes(p.id) && !c.private)) {
    problems.push(`${p.id}: add "private: true" if they are under 70, or else a birth or death year`);
  }
  if (p.portrait && !existsSync(p.portrait)) problems.push(`${p.id}: ${p.portrait} does not exist`);
}
refs("family", "people", family?.people);
for (const id of [...featured, ...(family?.photos ?? [])]) if (!photos.some(f => f.id === id)) problems.push(`The home page names "${id}", which is not in the list of photos`);
for (const side of family?.sides ?? []) {
  refs("family", "sides", [side.person]);
  if (!photos.some(f => f.id === side.photo)) problems.push(`The home page names "${side.photo}", which is not in the list of photos`);
}
if (cover && !existsSync(cover.src)) problems.push(`cover: ${cover.src} does not exist`);
for (const h of histories) refs(h.id, "people", h.people);
for (const f of [...photos, ...records]) {
  refs(f.id, "people", f.people);
  if (!f.title) problems.push(`${f.id}: needs a title`);
  if (!existsSync(f.src)) problems.push(`${f.id}: ${f.src} does not exist`);
}
if (!email) console.log("Note: no email address yet, so the site says one is coming soon");

console.log(problems.length ? problems.join("\n") : `OK: ${people.length} people, ${photos.length} photos, ${records.length} records`);
process.exitCode = problems.length ? 1 : 0;
