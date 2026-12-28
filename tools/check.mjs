// Checks data/family.js for mistakes. Run from the repository's top folder: node tools/check.mjs
import { existsSync, readFileSync } from "node:fs";
import vm from "node:vm";

const window = {};
vm.runInNewContext(readFileSync("data/family.js", "utf8"), { window });
const { people, photos, email } = window.FAMILY;
const problems = [];
const ids = new Set(people.map(p => p.id));

for (const list of [people, photos]) {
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
  if (p.private && (p.born || p.died || p.story || p.portrait)) problems.push(`${p.id} is private, so leave out dates, story and portrait: this file is public`);
  if (!p.private && !p.died && !(p.born <= new Date().getFullYear() - 70)) {
    problems.push(`${p.id}: add "private: true" if they are under 70, or else a birth or death year`);
  }
  if (p.portrait && !existsSync(p.portrait)) problems.push(`${p.id}: ${p.portrait} does not exist`);
}
for (const f of photos) {
  refs(f.id, "people", f.people);
  if (!f.title) problems.push(`${f.id}: needs a title`);
  if (!existsSync(f.src)) problems.push(`${f.id}: ${f.src} does not exist`);
}
if (!email) problems.push("email is missing");

console.log(problems.length ? problems.join("\n") : `OK: ${people.length} people, ${photos.length} photos`);
process.exitCode = problems.length ? 1 : 0;
