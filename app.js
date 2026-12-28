{
  const { people, photos, email, sample } = window.FAMILY;
  const main = document.getElementById("main");
  const viewer = document.getElementById("viewer");
  const byId = new Map(people.map(p => [p.id, p]));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const known = ids => (ids || []).map(id => byId.get(id)).filter(Boolean);
  const paragraphs = s => s ? s.split(/\n\s*\n/).map(t => `<p>${esc(t.trim())}</p>`).join("") : "";
  const decade = p => p.year ? `${Math.floor(p.year / 10) * 10}s` : "";
  const when = p => p.year ? (p.about ? `about ${p.year}` : `${p.year}`) : "Date unknown";
  const childrenOf = p => people.filter(c => c.parents?.includes(p.id)).sort((a, b) => (a.born ?? 9999) - (b.born ?? 9999));
  const photosOf = p => photos.filter(f => f.people?.includes(p.id));
  const sorted = [...photos].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));

  function years(p) {
    if (p.living) return "";
    if (p.born && p.died) return `${p.born} to ${p.died}`;
    if (p.born) return `Born ${p.born}`;
    return p.died ? `Died ${p.died}` : "";
  }

  function mailto(subject, lines) {
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`;
  }

  // Pieces shared by several pages

  function face(p) {
    if (p.portrait) return `<img class="face" src="${esc(p.portrait)}" alt="">`;
    const words = p.name.split(/\s+/);
    const initials = words[0][0] + (words.length > 1 ? words.at(-1)[0] : "");
    return `<span class="face" aria-hidden="true">${esc(initials)}</span>`;
  }

  const card = p => `<a class="card" href="#person-${esc(p.id)}">${face(p)}<span><b>${esc(p.name)}</b><small>${esc(years(p))}</small></span></a>`;

  const image = (f, attrs = "") => `<img src="${esc(f.src)}" alt="${esc(f.title)}"${f.w && f.h ? ` width="${+f.w}" height="${+f.h}"` : ""} ${attrs}>`;

  const album = list => `<div class="album">${list.map(f =>
    `<a href="#photo-${esc(f.id)}">${image(f, 'loading="lazy"')}<b>${esc(f.title)}</b><span>${esc(when(f))}</span></a>`).join("")}</div>`;

  // Pages

  function home() {
    const featured = photos.filter(f => f.featured).slice(0, 5);
    const decades = [...new Set(sorted.map(decade).filter(Boolean))];
    return `<section class="band hero">
      <div class="stack"><h1>The Bittker family</h1>
        <p>Our family tree, and the photos and stories that go with it.</p>
        <div class="row"><a class="btn main" href="#tree">See the family tree</a><a class="btn" href="#photos">Browse photos</a></div></div>
      <div class="prints">${featured.map(f => `<a href="#photo-${esc(f.id)}">${image(f)}</a>`).join("")}</div>
    </section>
    <section class="band stack"><h2>Photos by decade</h2>
      <div class="decades">${decades.map(d => `<a href="#photos-${d}">${d}</a>`).join(" ")}</div>
      ${album(sorted.slice(0, 8))}
    </section>
    <section class="band pink stack"><h2>Have photos in a drawer or on your phone?</h2>
      <p>Email them to us and we will add them to the album. Tell us who is in them if you know.</p>
      <div><a class="btn main" href="#add">Add your photos</a></div>
    </section>`;
  }

  // A family starts with someone who has no recorded parents, and whose partners have none either.
  function founders() {
    const seen = new Set();
    return people.filter(p => {
      if (seen.has(p.id) || known(p.parents).length || known(p.partners).some(q => known(q.parents).length)) return false;
      known(p.partners).forEach(q => seen.add(q.id));
      return true;
    });
  }

  function branch(p, root, path = []) {
    const partners = known(p.partners);
    const children = path.includes(p.id) ? [] : childrenOf(p);
    const other = partners.filter(q => known(q.parents).length);
    const caption = c => {
      const parent = known(c.parents).find(q => q.id !== p.id);
      return partners.length > 1 && parent ? `<span class="of">with ${esc(parent.name)}</span>` : "";
    };
    return `<div class="couple">${[p, ...partners].map(card).join("")}</div>
      ${other.map(q => {
        const line = founderOf(q);
        return line && line !== root ? `<a class="also" href="#tree-${esc(line.id)}">${esc(q.name)}'s family</a>` : "";
      }).join("")}
      ${children.length ? `<ul>${children.map(c => `<li>${caption(c)}${branch(c, root, [...path, p.id])}</li>`).join("")}</ul>` : ""}`;
  }

  function founderOf(p) {
    const roots = founders();
    const seen = new Set();
    const queue = [p];
    while (queue.length) {
      const q = queue.shift();
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      const root = roots.find(r => r === q || r.partners?.includes(q.id));
      if (root) return root;
      queue.push(...known(q.parents));
    }
  }

  const lineName = p => [p, ...known(p.partners)].map(q => q.name).join(" and ");

  function tree(id) {
    const roots = founders();
    const root = roots.find(p => p.id === id) || roots[0];
    if (!root) return `<section class="band stack"><h1>Family tree</h1><p>Nobody has been added yet.</p></section>`;
    return `<section class="band stack"><h1>Family tree</h1>
      <p class="soft">Choose anyone to see their photos and story.</p>
      ${roots.length > 1 ? `<label>Start from<select id="line">${roots.map(r =>
        `<option value="${esc(r.id)}"${r === root ? " selected" : ""}>${esc(lineName(r))}</option>`).join("")}</select></label>` : ""}
      <div class="scroll" tabindex="0" role="region" aria-label="Family tree"><ul class="tree"><li>${branch(root, root)}</li></ul></div>
    </section>`;
  }

  function person(id) {
    const p = byId.get(id);
    if (!p) return missing();
    const parents = known(p.parents);
    const siblings = people.filter(q => q !== p && q.parents?.some(x => p.parents?.includes(x)));
    const groups = [["Parents", parents], ["Brothers and sisters", siblings], ["Partner", known(p.partners)], ["Children", childrenOf(p)]]
      .filter(([, list]) => list.length);
    const pictures = sorted.filter(f => f.people?.includes(p.id));
    const line = founderOf(p);
    const fix = mailto(`About ${p.name}`, [`I have something to add or correct about ${p.name}:`, "", ""]);
    return `<section class="band person">${face(p)}<div class="stack"><h1>${esc(p.name)}</h1>
        ${years(p) ? `<p>${esc(years(p))}</p>` : ""}${paragraphs(p.story)}
        <div class="row">${line ? `<a href="#tree-${esc(line.id)}">See in the family tree</a>` : ""}<a href="${esc(fix)}">Add or correct something</a></div></div></section>
      ${groups.length ? `<section class="band rels">${groups.map(([title, list]) => `<div><h2>${title}</h2>${list.map(card).join("")}</div>`).join("")}</section>` : ""}
      <section class="band pink stack"><h2>Photos</h2>${pictures.length ? album(pictures) :
        `<p>No photos of ${esc(p.name)} yet. <a href="#add">Send us one</a> if you have it.</p>`}</section>`;
  }

  let shown = sorted; // the photos that Previous and Next move through

  function photosPage(from) {
    const decades = [...new Set(sorted.map(decade).filter(Boolean))];
    const pictured = people.filter(p => photosOf(p).length).sort((a, b) => a.name.localeCompare(b.name));
    return `<section class="band stack"><h1>Photos</h1>
      <div class="filters">
        <label>Search<input id="q" type="search" placeholder="A name, place or event"></label>
        <label>Person<select id="who"><option value="">Everyone</option>${pictured.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}</select></label>
        <label>Decade<select id="when"><option value="">Any time</option>${decades.map(d => `<option${d === from ? " selected" : ""}>${d}</option>`).join("")}</select></label>
      </div>
      <p id="count" class="soft" role="status"></p><div id="results"></div></section>`;
  }

  function filterPhotos() {
    const value = id => document.getElementById(id).value;
    const words = value("q").toLowerCase().split(/\s+/).filter(Boolean);
    shown = sorted.filter(f => {
      const text = [f.title, f.caption, f.place, f.year, ...known(f.people).map(p => p.name)].join(" ").toLowerCase();
      return words.every(w => text.includes(w)) &&
        (!value("who") || f.people?.includes(value("who"))) &&
        (!value("when") || decade(f) === value("when"));
    });
    document.getElementById("count").textContent = shown.length === 1 ? "1 photo" : `${shown.length} photos`;
    document.getElementById("results").innerHTML = shown.length ? album(shown) : "<p>No photos match. Try fewer words or another decade.</p>";
  }

  function add() {
    return `<section class="band add">
      <div class="stack"><h1>Add your photos</h1>
        <p>Send them by email. We will put them in the album and link them to the right people.</p>
        <ol><li>Fill in what you know. Leave the rest blank.</li>
          <li>Press "Write the email". Your email app opens with your notes in it.</li>
          <li>Attach your photos and send.</li></ol>
        <p>Or email us directly:</p><p class="address"><a href="mailto:${esc(email)}">${esc(email)}</a></p>
        <p class="soft">Anyone can see this website. Please ask before sending photos of living people, and always for children.</p>
      </div>
      <form id="form" class="stack">
        <label>Your name<input id="f-name" autocomplete="name"></label>
        <label>Who is in the photos?<input id="f-who" placeholder="Left to right, if you can"></label>
        <label>When were they taken?<input id="f-when" placeholder="A year or a guess is fine"></label>
        <label>Where?<input id="f-where"></label>
        <label>The story behind them<textarea id="f-story" rows="4"></textarea></label>
        <div><button class="main">Write the email</button></div>
        <div id="draft" class="stack" hidden>
          <p role="status">If your email app did not open, copy this into an email to <b>${esc(email)}</b>. Nothing has been sent yet.</p>
          <pre id="text"></pre><div><button type="button" id="copy">Copy the text</button></div>
        </div>
      </form></section>`;
  }

  function writeEmail(event) {
    event.preventDefault();
    const value = id => document.getElementById(id).value.trim();
    const lines = [["From", "f-name"], ["Who is in them", "f-who"], ["When", "f-when"], ["Where", "f-where"], ["Story", "f-story"]]
      .filter(([, id]) => value(id)).map(([label, id]) => `${label}: ${value(id)}`);
    lines.push("", "(Remember to attach your photos.)");
    document.getElementById("text").textContent = lines.join("\n");
    document.getElementById("draft").hidden = false;
    location.href = mailto("Photos for the family website", lines);
  }

  async function copyDraft(event) {
    const button = event.target;
    try {
      await navigator.clipboard.writeText(document.getElementById("text").textContent);
      button.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(document.getElementById("text"));
      button.textContent = "Selected, now copy it";
    }
  }

  const missing = () => `<section class="band stack"><h1>We can't find that page</h1><p><a href="#home">Go to the home page</a></p></section>`;

  function openPhoto(f) {
    const list = shown.includes(f) ? shown : sorted;
    const i = list.indexOf(f);
    const step = (j, label, rel) => list[j] ? `<a class="btn" data-step="${rel}" href="#photo-${esc(list[j].id)}">${label}</a>` : "";
    const about = mailto(`About the photo "${f.title}"`, [`I know something about "${f.title}":`, "", ""]);
    viewer.innerHTML = `${image(f)}<div class="stack">
      <div class="row bar"><div class="row">${step(i - 1, "Previous", "prev")}${step(i + 1, "Next", "next")}</div><button type="button" id="close">Close</button></div>
      <h2>${esc(f.title)}</h2>
      <p class="soft">${esc([when(f), f.place].filter(Boolean).join(", "))}</p>
      ${paragraphs(f.caption)}
      ${known(f.people).length ? `<div class="cards">${known(f.people).map(card).join("")}</div>` : ""}
      <p class="soft">${f.from ? `Shared by ${esc(f.from)}. ` : ""}<a href="${esc(about)}">Tell us more about this photo</a></p></div>`;
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
    document.getElementById("close").focus({ preventScroll: true });
  }

  // Routing: every page and photo has its own #address, so it can be bookmarked or sent.

  let page = null; // the page behind an open photo

  function show(hash) {
    const [, name, id] = hash.match(/^(home|tree|photos|person|add)(?:-(.+))?$/) || [];
    const pages = { home, tree, photos: photosPage, person, add };
    shown = name === "person" && byId.has(id) ? sorted.filter(f => f.people?.includes(id)) : sorted;
    main.innerHTML = (pages[name] || missing)(id);
    if (name === "photos") filterPhotos();
    const section = name === "person" ? "tree" : name;
    document.querySelectorAll("nav a").forEach(a => a.getAttribute("href") === `#${section}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    const title = main.querySelector("h1").textContent;
    document.title = name === "home" ? title : `${title} | The Bittker family`;
    const scroller = main.querySelector(".scroll");
    if (scroller) scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
  }

  function route() {
    let hash = "home";
    try { hash = decodeURIComponent(location.hash.slice(1)) || "home"; } catch { /* a damaged link opens the home page */ }
    if (hash === "main") return main.focus();
    const photo = hash.startsWith("photo-") && photos.find(f => f.id === hash.slice(6));
    if (photo) {
      if (page === null) show(page = "photos");
      return openPhoto(photo);
    }
    const first = page === null;
    const wasOpen = viewer.open;
    if (wasOpen) viewer.close();
    if (hash === page) return;
    show(page = hash);
    if (!first) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
  }

  main.addEventListener("input", e => { if (["q", "who", "when"].includes(e.target.id)) filterPhotos(); });
  main.addEventListener("change", e => { if (e.target.id === "line") location.hash = `tree-${e.target.value}`; });
  main.addEventListener("submit", writeEmail);
  main.addEventListener("click", e => { if (e.target.id === "copy") copyDraft(e); });
  viewer.addEventListener("click", e => { if (e.target === viewer || e.target.id === "close") viewer.close(); });
  viewer.addEventListener("keydown", e => {
    const step = { ArrowLeft: "prev", ArrowRight: "next" }[e.key];
    if (step) viewer.querySelector(`[data-step=${step}]`)?.click();
  });
  viewer.addEventListener("close", () => { if (location.hash.startsWith("#photo-")) location.hash = page; });
  addEventListener("hashchange", route);

  document.getElementById("sample").hidden = !sample;
  route();
}
