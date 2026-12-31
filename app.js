{
  const { people, photos, records = [], histories = [], featured = [], family, cover, email, sample } = window.FAMILY;
  const SITE = "The Bittker Family";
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
  const siblingsOf = p => people.filter(q => q.id !== p.id && q.parents?.some(x => p.parents?.includes(x))).sort((a, b) => age(a) - age(b));
  const cousinsOf = p => [...new Set(known(p.parents).flatMap(siblingsOf).flatMap(childrenOf))];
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
    if (yearIn(from) && yearIn(to)) return ` <span>${esc(from)}–${esc(to)}</span>`;
    if (yearIn(from)) return ` <span>born ${esc(from)}</span>`;
    return yearIn(to) ? ` <span>died ${esc(to)}</span>` : "";
  };

  const link = p => `<a href="#person-${esc(p.id)}">${esc(p.name)}</a>`;
  const mailto = (subject, lines) => esc(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`);
  const correction = subject => email ? `<p class="fix"><a href="${mailto(subject, [`About ${subject}:`, "", ""])}">Email an addition or correction</a></p>` : "";
  const rows = list => list.filter(([, value]) => value).map(([label, value]) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`).join("");
  const image = (f, attrs) => `<img src="${esc(f.src)}" alt="${esc(f.title)}" ${attrs}${f.w && f.h ? ` width="${+f.w}" height="${+f.h}"` : ""}>`;
  const shots = list => list.map(f => `<a class="shot" href="#photo-${esc(f.id)}">${image(f, 'loading="lazy"')}<b>${esc(f.title)}</b><span>${esc(when(f))}</span></a>`).join("");
  const page = (title, body) => `<div class="page"><h1>${esc(title)}</h1>${body}</div>`;
  const opening = h => esc(h.text.split(/\n\s*\n/)[0]);
  const cards = list => `<div class="chapters">${list.map(h => `<div><h2><a href="#history-${esc(h.id)}">${esc(h.title)}</a></h2><p>${opening(h)}</p><p><a href="#history-${esc(h.id)}">Read the story</a></p></div>`).join("")}</div>`;

  // The two families the home page's couple come from.
  const sides = () => family?.sides ? `<section class="band sides">${family.sides.map(({ person: id, title, photo: src }) => {
    const p = byId.get(id);
    const f = photos.find(x => x.id === src);
    const groups = [["Parents", known(p.parents)], ["Brothers and sisters", siblingsOf(p)], ["First cousins", cousinsOf(p)]];
    return `<div>${f ? `<a href="#photo-${esc(f.id)}">${image(f, "")}</a>` : ""}<h2>${esc(title)}</h2>${groups.filter(([, list]) => list.length).map(([label, list]) =>
      `<h3>${label}</h3><ul>${list.map(q => `<li>${link(q)}</li>`).join("")}</ul>`).join("")}</div>`;
  }).join("")}</section>` : "";

  function home() {
    const chosen = featured.map(id => album.find(f => f.id === id)).filter(Boolean);
    const faces = known(family?.people).map(p => `<a href="#person-${esc(p.id)}">${p.portrait ? `<img src="${esc(p.portrait)}" alt="">` : ""}<b>${esc(p.name.split(" ")[0])}</b></a>`).join("");
    const ours = (family?.photos || []).map(id => album.find(f => f.id === id)).filter(Boolean);
    const picks = chosen.length ? chosen : album.slice(0, 5);
    return `<section class="cover">${cover ? `<img src="${esc(cover.src)}" alt="${esc(cover.alt)}" width="${+cover.w}" height="${+cover.h}">` : ""}
        <div class="lead"><h1>${esc(family?.title ?? SITE)}</h1><p>${esc(family?.text ?? "Our family tree, records and photographs, gathered in one place.")}</p></div>${cover?.credit ? `<small>${esc(cover.credit)}</small>` : ""}</section>
      ${faces ? `<section class="band"><h2>Our family</h2><div class="faces">${faces}</div></section>` : ""}
      ${ours.length ? `<section class="band pair">${shots(ours)}</section>` : ""}
      ${sides()}
      <section class="band"><div class="head"><h2>Where we come from</h2><a href="#tree">Explore the family tree</a></div>
        ${cards(histories.slice(0, 3))}${histories.length > 3 ? `<p class="more"><a href="#histories">All ${histories.length} family histories</a></p>` : ""}</section>
      ${picks.length ? `<section class="band"><div class="head"><h2>From the older albums</h2><a href="#photos">See all ${photos.length} photographs</a></div><div class="spread">${shots(picks)}</div>
        <p class="decades">${decades.map(d => `<a href="#photos-${d}">${d}</a>`).join("")}</p></section>` : ""}
      <section class="band woods"><h2>Do you have a photograph to add?</h2>
        <div><p>Family pictures, names, dates and corrections are all welcome.</p><a class="button" href="#send">How to send them</a></div></section>`;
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
      return parent ? ` <span>with ${esc(parent.name)}</span>` : "";
    };
    return `${link(p)}${years(p)}${partners.map(q => ` <em>&amp;</em> ${link(q)}${years(q)}`).join("")}${note}
      ${children.length ? `<ul>${children.map(c => `<li>${branch(c, [...path, p.id], other(c))}</li>`).join("")}</ul>` : ""}`;
  }

  function tree() {
    return page("Family tree", `${sides()}<p>Children are listed under their parents. An ampersand means married or partnered.</p>
      ${founders().map(p => `<h2>${esc([p, ...known(p.partners)].map(q => q.name).join(" and "))}</h2><ul class="tree"><li>${branch(p)}</li></ul>`).join("")}`);
  }

  function peoplePage() {
    return page("People", `<table class="index"><thead><tr><th>Name</th><th>Born</th><th>Died</th><th>Photos</th></tr></thead><tbody>${index.map(p =>
        `<tr><td>${link(p)}</td><td>${esc(shortDate(born(p)))}</td><td>${esc(shortDate(died(p)))}</td><td>${photosOf(p).length || ""}</td></tr>`).join("")}</tbody></table>`);
  }

  function person(id) {
    const p = byId.get(id);
    if (!p) return missing();
    const names = list => list.map(link).join("<br>");
    const pictures = photosOf(p);
    const details = rows([["Born", esc(born(p))], ["Died", esc(died(p))], ...(p.private ? [] : (p.facts || []).map(([label, value]) => [esc(label), esc(value)])), ["Parents", names(known(p.parents))], ["Siblings", names(siblingsOf(p))],
      ["First cousins", names(cousinsOf(p))], ["Married / partner", names(known(p.partners))], ["Children", names(childrenOf(p))]]);
    const story = p.story ? `<div class="story">${paragraphs(p.story)}</div>` : "";
    const portrait = p.portrait ? `<img class="portrait" src="${esc(p.portrait)}" alt="${esc(p.name)}">` : "";
    const record = `<div>${details ? `<table class="record">${details}</table>` : ""}${correction(p.name)}</div>`;
    return page(p.name, `${story || portrait ? `<div class="cols"><div>${portrait}${story}</div>${record}</div>` : record}
      ${pictures.length ? `<h2>Photographs</h2><div class="thumbs">${shots(pictures)}</div>` : ""}
      ${p.links?.length ? `<h2>Links</h2><ul class="asks">${p.links.filter(([, url]) => url.startsWith("https://")).map(([label, url]) => `<li><a href="${esc(url)}">${esc(label)}</a></li>`).join("")}</ul>` : ""}
      ${recordsOf(p).length ? `<h2>Records</h2>${recordList(recordsOf(p))}` : ""}`);
  }

  function photosPage(from) {
    return page("Photographs", `<form><label>Search <input id="q" type="search" placeholder="A name, place or year"></label>
        <label>Decade <select id="when"><option value="">All</option>${decades.map(d => `<option${d === from ? " selected" : ""}>${d}</option>`).join("")}</select></label></form>
      <p id="count" role="status"></p><div id="results" class="thumbs"></div>`);
  }

  function filterPhotos() {
    const words = document.getElementById("q").value.toLowerCase().split(/\s+/).filter(Boolean);
    const from = document.getElementById("when").value;
    const list = album.filter(f => {
      const text = [f.title, f.caption, f.place, f.year, ...known(f.people).map(p => p.name)].join(" ").toLowerCase();
      return words.every(w => text.includes(w)) && (!from || decade(f) === from);
    });
    document.getElementById("count").textContent = list.length === 1 ? "1 photograph" : `${list.length} photographs`;
    document.getElementById("results").innerHTML = shots(list);
  }

  const recordList = list => `<ul class="asks">${list.map(f => `<li><a href="#record-${esc(f.id)}">${esc(f.title)}</a></li>`).join("")}</ul>`;
  const recordsPage = () => page("Records", `<p>Census pages, certificates and other documents, oldest first.</p>${recordList(papers)}`);

  // One photograph or record, with links to the ones before and after it.
  function item(list, id, kind, all) {
    const i = list.findIndex(f => f.id === id);
    if (i < 0) return missing();
    const f = list[i];
    const step = (g, label) => g ? `<a href="#${kind}-${esc(g.id)}">${label}</a>` : `<span>${label}</span>`;
    const source = f.url?.startsWith("https://") ? `<a href="${esc(f.url)}">${esc(f.source)}</a>` : esc(f.source);
    return page(f.title, `<div class="steps">${step(list[i - 1], "Previous")}<a href="#${kind}s">${all}</a>${step(list[i + 1], "Next")}</div>
      <div class="${kind === "record" ? "sheet" : "cols"}"><a href="${esc(f.src)}">${image(f, 'class="photo"')}</a>
      <div><table class="record">${rows([["Date", esc(when(f))], ["Place", esc(f.place)], ["People", known(f.people).map(link).join("<br>")],
        ["Notes", paragraphs(f.caption)], ["Source", source], ["Sent by", esc(f.from)]])}</table>${correction(f.title)}</div></div>`);
  }

  const photo = id => item(album, id, "photo", "All photographs");
  const record = id => item(papers, id, "record", "All records");

  const historiesPage = () => page("Family histories", cards(histories));

  function history(id) {
    const h = histories.find(x => x.id === id);
    if (!h) return missing();
    const pictures = album.filter(f => f.people?.length && f.people.every(x => h.people?.includes(x)));
    return page(h.title, `<div class="cols"><div class="story">${paragraphs(h.text)}</div>
      <div>${known(h.people).length ? `<table class="record">${rows([["People", known(h.people).map(link).join("<br>")]])}</table>` : ""}<p class="fix"><a href="#histories">All family histories</a></p></div></div>
      ${pictures.length ? `<h2>Photographs</h2><div class="thumbs">${shots(pictures)}</div>` : ""}`);
  }

  function send() {
    const questions = ["Who is in the photo (left to right):", "When it was taken:", "Where it was taken:", "Anything else you know about it:", "Your name:"];
    const asks = `<ul class="asks">${questions.map(q => `<li>${q.slice(0, -1)}</li>`).join("")}</ul>`;
    if (!email) return page("Send photos", `<p>Soon you will be able to email your photographs and corrections to this archive. The address will be posted here.</p>
      <h2>In the meantime, gather what you have</h2><p>It helps to know:</p>${asks}`);
    return page("Send photos", `<p>Attach your photographs to an email and send them to:</p>
      <p class="mail"><a href="${mailto("Photos for the family archive", questions.flatMap(q => [q, ""]))}">${esc(email)}</a></p>
      <h2>Please include what you know</h2>${asks}
      <p class="fix">A guess is fine, and so is leaving some out. Corrections to names and dates are welcome at the same address.</p>
      <p>This site is public. Please ask living people before sending their photographs, and parents before sending any of children.</p>`);
  }

  const missing = () => page("Page not found", `<p><a href="#home">Return to the home page</a></p>`);

  // Every page has its own #address, so it can be bookmarked or sent.
  const pages = { home, tree, people: peoplePage, person, histories: historiesPage, history, photos: photosPage, photo, records: recordsPage, record, send };
  const section = { person: "people", photo: "photos", record: "records", history: "histories" };

  function show() {
    let hash = "home";
    try { hash = decodeURIComponent(location.hash.slice(1)) || "home"; } catch { /* a damaged link opens the home page */ }
    const [, name, id] = hash.match(/^([a-z]+)(?:-(.+))?$/) || [];
    document.body.dataset.page = name || "";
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
