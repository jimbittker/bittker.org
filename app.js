{
  const { people, photos, records = [], histories = [], email, sample } = window.FAMILY;
  const SITE = "Bittker Family Archive";
  const main = document.getElementById("main");
  const byId = new Map(people.map(p => [p.id, p]));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const known = ids => (ids || []).map(id => byId.get(id)).filter(Boolean);
  const paragraphs = s => s ? s.split(/\n\s*\n/).map(t => `<p>${esc(t.trim())}</p>`).join("") : "";
  const decade = f => f.year ? `${Math.floor(f.year / 10) * 10}s` : "Undated";
  const when = f => f.date || (f.year ? `${f.about ? "about " : ""}${f.year}` : "undated");
  // Dates are written as text ("17 July 1931", "about 1870"). Lists show and sort by the year in them.
  const yearIn = date => String(date ?? "").match(/\d{4}/)?.[0] ?? "";
  const shortDate = date => (/about|before|after|or/.test(date) ? "c.\u00a0" : "") + yearIn(date);
  const age = p => +(yearIn(p.born) || 9999);
  const childrenOf = p => people.filter(c => c.parents?.includes(p.id)).sort((a, b) => age(a) - age(b));
  const byYear = list => [...list].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  const album = byYear(photos);
  const papers = byYear(records);
  const photosOf = p => album.filter(f => f.people?.includes(p.id));
  const recordsOf = p => papers.filter(f => f.people?.includes(p.id));
  const decades = [...new Set(album.map(decade))];
  const surname = p => p.name.split(/\s+/).at(-1);
  const index = [...people].sort((a, b) => surname(a).localeCompare(surname(b)) || a.name.localeCompare(b.name));

  // People marked private are shown by name only, whatever else their entry holds.
  const born = p => p.private ? "" : p.born ?? "";
  const died = p => p.private ? "" : p.died ?? "";
  const years = p => {
    const from = shortDate(born(p));
    const to = shortDate(died(p));
    if (yearIn(from) && yearIn(to)) return ` (${esc(from)}-${esc(to)})`;
    if (yearIn(from)) return ` (b. ${esc(from)})`;
    return yearIn(to) ? ` (d. ${esc(to)})` : "";
  };

  const link = p => `<a href="#person-${esc(p.id)}">${esc(p.name)}</a>`;
  const mailto = (subject, lines) => esc(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`);
  const correction = subject => email ? `<h2>Corrections</h2><p><a href="${mailto(subject, [`About ${subject}:`, "", ""])}">Email an addition or correction</a></p>` : "";
  const rows = list => list.filter(([, value]) => value).map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join("");
  const image = (f, attrs) => `<img src="${esc(f.src)}" alt="${esc(f.title)}" ${attrs}${f.w && f.h ? ` width="${+f.w}" height="${+f.h}"` : ""}>`;
  const thumbs = list => `<div class="thumbs">${list.map(f =>
    `<div><a href="#photo-${esc(f.id)}">${image(f, 'loading="lazy"')}${esc(f.title)}</a><br>${esc(when(f))}</div>`).join("")}</div>`;

  function home() {
    return `<h1>${SITE}</h1>
      <p>Family tree, records and photographs of the Bittker family and related families.</p>
      <h2>Contents</h2>
      <ul>
        <li><a href="#tree">Family Tree</a></li>
        <li><a href="#people">People</a> (${people.length})</li>
        ${histories.length ? `<li><a href="#histories">Family Histories</a> (${histories.length})</li>` : ""}
        ${records.length ? `<li><a href="#records">Records</a> (${records.length})</li>` : ""}
        <li><a href="#photos">Photographs</a> (${photos.length})<br>${decades.map(d => `<a href="#photos-${d}">${d}</a>`).join(" | ")}</li>
      </ul>
      <h2>Contribute</h2>
      <p>If you have family photographs or a correction, <a href="#send">see how to send them</a>.</p>`;
  }

  // Each tree starts with someone who has no recorded parents, and whose partners have none either.
  function founders() {
    const seen = new Set();
    return people.filter(p => {
      if (seen.has(p.id) || known(p.parents).length || known(p.partners).some(q => known(q.parents).length)) return false;
      known(p.partners).forEach(q => seen.add(q.id));
      return true;
    });
  }

  function branch(p, path = [], note = "") {
    const partners = known(p.partners);
    const children = path.includes(p.id) ? [] : childrenOf(p);
    const other = c => {
      const parent = partners.length > 1 && known(c.parents).find(q => q.id !== p.id);
      return parent ? ` [with ${esc(parent.name)}]` : "";
    };
    return `${link(p)}${years(p)}${partners.map(q => ` + ${link(q)}${years(q)}`).join("")}${note}
      ${children.length ? `<ul>${children.map(c => `<li>${branch(c, [...path, p.id], other(c))}</li>`).join("")}</ul>` : ""}`;
  }

  function tree() {
    return `<h1>Family Tree</h1>
      <p>Children are listed under their parents. A plus sign (+) means married or partnered.</p>
      ${founders().map(p => `<h2>${esc([p, ...known(p.partners)].map(q => q.name).join(" and "))}</h2><ul class="tree"><li>${branch(p)}</li></ul>`).join("")}`;
  }

  function peoplePage() {
    return `<h1>People</h1>
      <table class="index"><thead><tr><th>Name</th><th>Born</th><th>Died</th><th>Photos</th></tr></thead><tbody>${index.map(p =>
        `<tr><td>${link(p)}</td><td>${esc(shortDate(born(p)))}</td><td>${esc(shortDate(died(p)))}</td><td>${photosOf(p).length || ""}</td></tr>`).join("")}</tbody></table>`;
  }

  function person(id) {
    const p = byId.get(id);
    if (!p) return missing();
    const siblings = people.filter(q => q !== p && q.parents?.some(x => p.parents?.includes(x)));
    const names = list => list.map(link).join("<br>");
    const pictures = photosOf(p);
    const details = rows([["Born", esc(born(p))], ["Died", esc(died(p))], ...(p.private ? [] : (p.facts || []).map(([label, value]) => [esc(label), esc(value)])), ["Parents", names(known(p.parents))], ["Siblings", names(siblings)],
      ["Married / partner", names(known(p.partners))], ["Children", names(childrenOf(p))]]);
    return `<h1>${esc(p.name)}</h1>
      ${p.portrait ? `<img class="portrait" src="${esc(p.portrait)}" alt="${esc(p.name)}">` : ""}
      ${details ? `<table class="record">${details}</table>` : ""}
      ${p.story && !p.private ? `<h2>Notes</h2>${paragraphs(p.story)}` : ""}
      ${pictures.length ? `<h2>Photographs</h2>${thumbs(pictures)}` : ""}
      ${recordsOf(p).length ? `<h2>Records</h2>${recordList(recordsOf(p))}` : ""}
      ${correction(p.name)}`;
  }

  function photosPage(from) {
    return `<h1>Photographs</h1>
      <form><label>Search: <input id="q" type="search"></label>
        <label>Decade: <select id="when"><option value="">All</option>${decades.map(d => `<option${d === from ? " selected" : ""}>${d}</option>`).join("")}</select></label></form>
      <p id="count" role="status"></p><div id="results"></div>`;
  }

  function filterPhotos() {
    const words = document.getElementById("q").value.toLowerCase().split(/\s+/).filter(Boolean);
    const from = document.getElementById("when").value;
    const list = album.filter(f => {
      const text = [f.title, f.caption, f.place, f.year, ...known(f.people).map(p => p.name)].join(" ").toLowerCase();
      return words.every(w => text.includes(w)) && (!from || decade(f) === from);
    });
    document.getElementById("count").textContent = list.length === 1 ? "1 photograph" : `${list.length} photographs`;
    document.getElementById("results").innerHTML = thumbs(list);
  }

  const recordList = list => `<ul>${list.map(f => `<li><a href="#record-${esc(f.id)}">${esc(f.title)}</a></li>`).join("")}</ul>`;

  function recordsPage() {
    return `<h1>Records</h1><p>Census pages, certificates and other documents, oldest first.</p>${recordList(papers)}`;
  }

  // One photograph or record, with links to the ones before and after it.
  function item(list, id, kind, all) {
    const i = list.findIndex(f => f.id === id);
    if (i < 0) return missing();
    const f = list[i];
    const step = (g, label) => g ? `<a href="#${kind}-${esc(g.id)}">${label}</a>` : label;
    const source = f.url?.startsWith("https://") ? `<a href="${esc(f.url)}">${esc(f.source)}</a>` : esc(f.source);
    return `<h1>${esc(f.title)}</h1>
      <p>${step(list[i - 1], "Previous")} | ${all} | ${step(list[i + 1], "Next")}</p>
      <a href="${esc(f.src)}">${image(f, 'class="photo"')}</a>
      <table class="record">${rows([["Date", esc(when(f))], ["Place", esc(f.place)], ["People", known(f.people).map(link).join("<br>")],
        ["Notes", paragraphs(f.caption)], ["Source", source], ["Sent by", esc(f.from)]])}</table>
      ${correction(f.title)}`;
  }

  const photo = id => item(album, id, "photo", '<a href="#photos">All photographs</a>');
  const record = id => item(papers, id, "record", '<a href="#records">All records</a>');

  function historiesPage() {
    return `<h1>Family Histories</h1><ul>${histories.map(h => `<li><a href="#history-${esc(h.id)}">${esc(h.title)}</a></li>`).join("")}</ul>`;
  }

  function history(id) {
    const h = histories.find(x => x.id === id);
    if (!h) return missing();
    return `<h1>${esc(h.title)}</h1>${paragraphs(h.text)}
      ${known(h.people).length ? `<h2>People</h2><p>${known(h.people).map(link).join("<br>")}</p>` : ""}
      <p><a href="#histories">All family histories</a></p>`;
  }

  function send() {
    const questions = ["Who is in the photo (left to right):", "When it was taken:", "Where it was taken:", "Anything else you know about it:", "Your name:"];
    if (!email) return `<h1>Send Photos</h1><p>Soon you will be able to email your photographs and corrections to this archive. The address will be posted here.</p>
      <p>In the meantime, please gather what you have. It helps to know:</p><ul>${questions.map(q => `<li>${q.slice(0, -1)}</li>`).join("")}</ul>`;
    return `<h1>Send Photos</h1>
      <p>Attach your photographs to an email and send them to:</p>
      <p><b><a href="${mailto("Photos for the family archive", questions.flatMap(q => [q, ""]))}">${esc(email)}</a></b></p>
      <p>Please include what you know:</p><ul>${questions.map(q => `<li>${q.slice(0, -1)}</li>`).join("")}</ul>
      <p>A guess is fine, and so is leaving some out. Corrections to names and dates are welcome at the same address.</p>
      <p>This site is public. Please ask living people before sending their photographs, and parents before sending any of children.</p>`;
  }

  const missing = () => `<h1>Page not found</h1><p><a href="#home">Return to the home page</a></p>`;

  // Every page has its own #address, so it can be bookmarked or sent.
  const pages = { home, tree, people: peoplePage, person, histories: historiesPage, history, photos: photosPage, photo, records: recordsPage, record, send };
  const section = { person: "people", photo: "photos", record: "records", history: "histories" };

  function show() {
    let hash = "home";
    try { hash = decodeURIComponent(location.hash.slice(1)) || "home"; } catch { /* a damaged link opens the home page */ }
    const [, name, id] = hash.match(/^([a-z]+)(?:-(.+))?$/) || [];
    main.innerHTML = (Object.hasOwn(pages, name ?? "") ? pages[name] : missing)(id);
    if (name === "photos") filterPhotos();
    document.querySelectorAll("nav a").forEach(a =>
      a.getAttribute("href") === `#${section[name] || name}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    const title = main.querySelector("h1").textContent;
    document.title = title === SITE ? SITE : `${title} - ${SITE}`;
  }

  main.addEventListener("input", e => { if (e.target.form) filterPhotos(); });
  main.addEventListener("submit", e => e.preventDefault());
  addEventListener("hashchange", () => { show(); scrollTo(0, 0); main.focus({ preventScroll: true }); });

  document.getElementById("sample").hidden = !sample;
  show();
}
