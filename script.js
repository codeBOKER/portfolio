(function () {
    var btn = document.getElementById("mail");
    var hint = document.getElementById("mail-hint");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var email = btn.getAttribute("data-email");
      function done(ok) {
        hint.textContent = ok ? "copied" : "select and copy";
        setTimeout(function () { hint.textContent = "click to copy"; }, 1800);
      }
      try {
        navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
      } catch (e) { done(false); }
    });
  })();

/* Projects IDE. Reads the <article class="project"> blocks in #projects-data. */
  (function () {
    var data = document.getElementById("projects-data");
    if (!data) return;

    var FILES = ["readme.md", "technologies.md", "links.md"];
    function fileLabel(file) { return file === "readme.md" ? "README.md" : file; }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var activeScript = document.currentScript;
    var projectsBase = new URL("projects/", activeScript ? activeScript.src : document.baseURI);

    function dedent(t) {
      t = t.replace(/^\s*\n/, "").replace(/\s+$/, "");
      var ls = t.split("\n"), min = 1e9;
      ls.forEach(function (l) {
        if (l.trim()) { var n = l.match(/^\s*/)[0].length; if (n < min) min = n; }
      });
      if (min === 1e9) min = 0;
      return ls.map(function (l) { return l.slice(min); }).join("\n");
    }

    var projects = [].map.call(data.querySelectorAll(".project"), function (a) {
      var files = {};
      [].forEach.call(a.querySelectorAll("script[data-file]"), function (script) {
        var file = (script.getAttribute("data-file") || "").toLowerCase();
        files[file] = dedent(script.textContent);
      });
      return {
        name: a.getAttribute("data-name") || "project",
        folder: a.getAttribute("data-folder") || a.getAttribute("data-name") || "project",
        icon: a.getAttribute("data-icon") || "",
        files: files
      };
    });
    if (!projects.length) return;
    function fetchProjectFile(p, file) {
      var names = file === "readme.md" ? ["README.md", "readme.md"] : [file];
      function attempt(index) {
        var path = new URL(encodeURIComponent(p.folder) + "/" + encodeURIComponent(names[index]), projectsBase).toString();
        return fetch(path).then(function (response) {
          if (!response.ok) throw new Error("Could not load " + names[index]);
          return response.text();
        }).catch(function (error) {
          if (index + 1 < names.length) return attempt(index + 1);
          throw error;
        });
      }
      return attempt(0);
    }
    Promise.all(projects.map(function (p) {
      return Promise.all(FILES.map(function (file) {
        return fetchProjectFile(p, file)
          .then(function (text) { p.files[file] = text; })
          .catch(function () {
            if (!p.files[file]) p.files[file] = "# " + p.name + "\n\nCould not load projects/" + p.folder + "/" + file;
          });
      }));
    })).then(function () { update(false); });

    var tabsEl = document.getElementById("p-tabs");
    var prev = document.getElementById("p-prev");
    var next = document.getElementById("p-next");
    var rootEl = document.getElementById("root-name");
    var filesEl = document.getElementById("files");
    var etabsEl = document.getElementById("e-tabs");
    var codeEl = document.getElementById("code");
    var rootIconEl = document.getElementById("root-icon");
    var rootPathEl = document.getElementById("root-path");
    var pathEl = document.getElementById("st-path");
    var posEl = document.getElementById("st-pos");
    var state = { p: 0, f: FILES[0], v: "preview" };

    function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;"); }

    function inline(s) {
      s = esc(s);
      s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)"'<>`]+)\)/g,
        '<span class="mk">[</span><a href="$2" target="_blank" rel="noopener">$1</a><span class="mk">](</span>$2<span class="mk">)</span>');
      s = s.replace(/`([^`]+)`/g, '<span class="cs">`$1`</span>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<span class="b">**$1**</span>');
      return s;
    }

    function line(l) {
      var m;
      if ((m = /^(#{1,6})(\s+)(.*)$/.exec(l))) return '<span class="h"><span class="mk">' + m[1] + "</span>" + m[2] + inline(m[3]) + "</span>";
      if ((m = /^(\s*)([-*])(\s+)(.*)$/.exec(l))) return m[1] + '<span class="bul">' + m[2] + "</span>" + m[3] + inline(m[4]);
      if ((m = /^(\s*)(\d+\.)(\s+)(.*)$/.exec(l))) return m[1] + '<span class="bul">' + m[2] + "</span>" + m[3] + inline(m[4]);
      if ((m = /^>\s?(.*)$/.exec(l))) return '<span class="mk">&gt;</span> <span class="q">' + inline(m[1]) + "</span>";
      return inline(l);
    }

    function renderCode(text) {
      var lines = text.split("\n"), fence = false, html = "";
      lines.forEach(function (l, i) {
        var cls = "tx", inner;
        if (/^\s*```/.test(l)) { fence = !fence; cls += " fence"; inner = esc(l); }
        else if (fence) { cls += " fb"; inner = esc(l); }
        else inner = line(l);
        html += '<div class="row"><span class="no">' + (i + 1) + '</span><span class="' + cls + '">' + (inner || "&#8203;") + "</span></div>";
      });
      codeEl.innerHTML = html;
      return lines.length;
    }

    var ICON_COLORS = [["#fca311", "#000000"], ["#3574f0", "#ffffff"], ["#6aab73", "#000000"], ["#cf8e6d", "#000000"], ["#9b6bdf", "#ffffff"]];
    function fillIcon(el, p) {
      var ic = p.icon;
      var small = el.classList.contains("sm");
      el.textContent = "";
      el.style.background = "";
      el.style.color = "";
      el.classList.remove("emoji");
      if (ic && (/^(https?:|data:image\/)|^\.{0,2}\//i.test(ic) || /\.(svg|png|jpe?g|webp|gif)$/i.test(ic))) {
        var img = document.createElement("img");
        img.src = ic; img.alt = "";
        el.style.background = "transparent";
        el.appendChild(img);
        return;
      }
      if (ic && /[^\x00-\x7f]/.test(ic)) {
        el.classList.add("emoji");
        el.textContent = ic;
        return;
      }
      var h = 0;
      for (var k = 0; k < p.name.length; k++) h = (h * 31 + p.name.charCodeAt(k)) >>> 0;
      var c = ICON_COLORS[h % ICON_COLORS.length];
      el.style.background = c[0];
      el.style.color = c[1];
      el.textContent = (ic || p.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2)).toUpperCase() || "PR";
    }
    function makeIcon(p) {
      var el = document.createElement("span");
      el.className = "pic";
      el.setAttribute("aria-hidden", "true");
      fillIcon(el, p);
      return el;
    }

    function destination(url) {
      if (/^(https?:|mailto:|tel:|#)/i.test(url)) return url;
      if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return "";
      return "projects/" + encodeURIComponent(projects[state.p].folder) + "/" + url.replace(/^\.\//, "");
    }

    function mdInline(s) {
      var images = [];
      s = s.replace(/!\[([^\]]*)\]\(([^\s)]+)(?:\s+\"([^\"]*)\")?\)/g, function (_, alt, src, title) {
        var href = destination(src);
        if (!href) return alt;
        var image = '<img class="md-image" loading="lazy" src="' + esc(href) + '" alt="' + esc(alt) + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>';
        var token = "\u0000IMG" + images.length + "\u0000";
        images.push(image);
        return token;
      });
      s = esc(s);
      s = s.replace(/\[([^\]]+)\]\(([^\s)"'<>`]+)\)/g, function (_, label, rawUrl) {
        var href = destination(rawUrl.replace(/&amp;/g, "&"));
        if (!href) return label;
        var external = /^(https?:|mailto:|tel:)/i.test(href);
        return '<a href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + label + '</a>';
      });
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      return s.replace(/\u0000IMG(\d+)\u0000/g, function (_, index) { return images[Number(index)] || ""; });
    }

    function normalizeMarkdown(text) {
      return text
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<div\b[^>]*>/gi, "").replace(/<\/div\s*>/gi, "\n")
        .replace(/<p\b[^>]*>/gi, "").replace(/<\/p\s*>/gi, "\n\n")
        .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi, function (_, level, heading) {
          return "\n" + new Array(Number(level) + 1).join("#") + " " + heading.replace(/<[^>]*>/g, "").trim() + "\n";
        })
        .replace(/<a\b[^>]*href\s*=\s*([\"'])(.*?)\1[^>]*>([\s\S]*?)<\/a\s*>/gi, function (_, quote, href, label) {
          return "[" + label.replace(/<[^>]*>/g, "").trim() + "](" + href + ")";
        })
        .replace(/<strong\b[^>]*>([\s\S]*?)<\/strong\s*>/gi, "**$1**")
        .replace(/<em\b[^>]*>([\s\S]*?)<\/em\s*>/gi, "*$1*")
        .replace(/<code\b[^>]*>([\s\S]*?)<\/code\s*>/gi, "`$1`")
        .replace(/<img\b[^>]*>/gi, function (tag) {
          function attr(name) {
            var match = new RegExp(name + "\\s*=\\s*([\\\"'])(.*?)\\1", "i").exec(tag);
            return match ? match[2] : "";
          }
          var src = attr("src"), alt = attr("alt");
          return src ? "![" + alt.replace(/\]/g, "\\]") + "](" + src + ")" : "";
        })
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<hr\s*\/?>/gi, "\n---\n")
        .replace(/<\/?(?:span|center)\b[^>]*>/gi, "")
        .replace(/\n{3,}/g, "\n\n");
    }

    function renderMd(text) {
      var lines = normalizeMarkdown(text).split("\n"), out = "", i = 0, m;
      var ul = /^\s*[-*]\s+/, ol = /^\s*\d+\.\s+/, fenceRe = /^\s*```/;
      while (i < lines.length) {
        var l = lines[i];
        if (fenceRe.test(l)) {
          var buf = []; i++;
          while (i < lines.length && !fenceRe.test(lines[i])) { buf.push(lines[i]); i++; }
          i++;
          out += "<pre><code>" + esc(buf.join("\n")) + "</code></pre>";
        } else if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) {
          out += "<h" + m[1].length + ">" + mdInline(m[2]) + "</h" + m[1].length + ">"; i++;
        } else if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
          function cells(row) { return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(function (cell) { return cell.trim(); }); }
          var headers = cells(l); i += 2;
          out += '<div class="table-wrap"><table><thead><tr>' + headers.map(function (cell) { return "<th>" + mdInline(cell) + "</th>"; }).join("") + "</tr></thead><tbody>";
          while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
            out += "<tr>" + cells(lines[i]).map(function (cell) { return "<td>" + mdInline(cell) + "</td>"; }).join("") + "</tr>";
            i++;
          }
          out += "</tbody></table></div>";
        } else if (/^\s*---+\s*$/.test(l)) {
          out += "<hr>"; i++;
        } else if (ul.test(l)) {
          out += "<ul>";
          while (i < lines.length && ul.test(lines[i])) { out += "<li>" + mdInline(lines[i].replace(ul, "")) + "</li>"; i++; }
          out += "</ul>";
        } else if (ol.test(l)) {
          out += "<ol>";
          while (i < lines.length && ol.test(lines[i])) { out += "<li>" + mdInline(lines[i].replace(ol, "")) + "</li>"; i++; }
          out += "</ol>";
        } else if (/^>/.test(l)) {
          var q = [];
          while (i < lines.length && /^>/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, "")); i++; }
          out += "<blockquote>" + mdInline(q.join(" ")) + "</blockquote>";
        } else if (!l.trim()) {
          i++;
        } else {
          var para = [l]; i++;
          while (i < lines.length && lines[i].trim() && !/^(\s*```|#{1,6}\s|\s*[-*]\s|\s*\d+\.\s|>)/.test(lines[i])) { para.push(lines[i]); i++; }
          out += "<p>" + mdInline(para.join(" ")) + "</p>";
        }
      }
      codeEl.innerHTML = out;
    }

    function button(cls, text, onclick) {
      var b = document.createElement("button");
      b.type = "button"; b.className = cls; b.textContent = text; b.addEventListener("click", onclick);
      return b;
    }

    function bindArrows(list) {
      list.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var tabs = [].slice.call(list.querySelectorAll("[role=tab]"));
        var i = tabs.indexOf(document.activeElement);
        if (i < 0) return;
        var n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[n].focus(); tabs[n].click(); e.preventDefault();
      });
    }

    var ptabs = projects.map(function (p, i) {
      var b = button("ptab", "", function () { state.p = i; state.f = FILES[0]; update(true); });
      var nm = document.createElement("span");
      nm.textContent = p.name;
      b.appendChild(makeIcon(p));
      b.appendChild(nm);
      b.setAttribute("role", "tab");
      tabsEl.appendChild(b);
      return b;
    });
    var sfiles = FILES.map(function (f) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "sfile";
      var ic = document.createElement("span"); ic.className = "ic"; ic.setAttribute("aria-hidden", "true");
      var nm = document.createElement("span"); nm.textContent = fileLabel(f);
      b.appendChild(ic); b.appendChild(nm);
      b.addEventListener("click", function () { state.f = f; update(false); });
      filesEl.appendChild(b);
      return b;
    });
    var etabs = FILES.map(function (f) {
      var b = button("etab", fileLabel(f), function () { state.f = f; update(false); });
      b.setAttribute("role", "tab");
      etabsEl.appendChild(b);
      return b;
    });
    bindArrows(tabsEl);
    bindArrows(etabsEl);
    var vPrev = document.getElementById("v-prev");
    var vSrc = document.getElementById("v-src");
    vPrev.addEventListener("click", function () { state.v = "preview"; update(false); });
    vSrc.addEventListener("click", function () { state.v = "source"; update(false); });

    function arrows() {
      prev.disabled = tabsEl.scrollLeft <= 1;
      next.disabled = tabsEl.scrollLeft + tabsEl.clientWidth >= tabsEl.scrollWidth - 1;
    }
    function reveal(t) {
      var l = t.offsetLeft, r = l + t.offsetWidth;
      if (l < tabsEl.scrollLeft) tabsEl.scrollTo({ left: l - 8, behavior: reduce ? "auto" : "smooth" });
      else if (r > tabsEl.scrollLeft + tabsEl.clientWidth) tabsEl.scrollTo({ left: r - tabsEl.clientWidth + 8, behavior: reduce ? "auto" : "smooth" });
    }
    function slide(dir) {
      tabsEl.scrollBy({ left: dir * Math.max(160, tabsEl.clientWidth * 0.6), behavior: reduce ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { slide(-1); });
    next.addEventListener("click", function () { slide(1); });
    tabsEl.addEventListener("scroll", arrows, { passive: true });
    window.addEventListener("resize", arrows);

    function update(scrollTab) {
      var p = projects[state.p];
      ptabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === state.p ? "true" : "false"); });
      sfiles.forEach(function (b, i) { b.setAttribute("aria-current", FILES[i] === state.f ? "true" : "false"); });
      etabs.forEach(function (b, i) { b.setAttribute("aria-selected", FILES[i] === state.f ? "true" : "false"); });
      vPrev.setAttribute("aria-pressed", state.v === "preview" ? "true" : "false");
      vSrc.setAttribute("aria-pressed", state.v === "source" ? "true" : "false");
      rootEl.textContent = p.name;
      rootPathEl.textContent = "~/projects/" + p.folder;
      fillIcon(rootIconEl, p);
      pathEl.textContent = p.name + " › " + fileLabel(state.f);
      var src = p.files[state.f] || "";
      codeEl.className = state.v === "preview" ? "code preview" : "code";
      codeEl.setAttribute("data-file", fileLabel(state.f));
      if (state.v === "preview" && state.f === "readme.md") codeEl.classList.add("project-sheet");
      if (state.v === "preview" && state.f === "technologies.md") codeEl.classList.add("tech-sheet");
      if (state.v === "preview" && state.f === "links.md") codeEl.classList.add("links-sheet");
      if (state.v === "preview") renderMd(src); else renderCode(src);
      posEl.textContent = "1:1    LF    UTF-8    4 spaces";
      codeEl.scrollTop = 0;
      if (scrollTab) reveal(ptabs[state.p]);
      arrows();
    }
    update(false);
  })();

/* Pixel dissolve: navy squares thin out into black as the band scrolls through the screen. */
  (function () {
    var band = document.getElementById("px-fade");
    var cv = document.getElementById("px-canvas");
    if (!band || !cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var navy = (getComputedStyle(document.documentElement).getPropertyValue("--navy") || "#14213d").trim();
    var cw = 14, cols = 0, rows = 0, noise = [], lastP = -1, queued = false;

    function rng(seed) {
      return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function size() {
      var r = band.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      cw = Math.max(4, Math.round((r.width < 600 ? 8 : 10) * dpr));
      cols = Math.ceil(cv.width / cw);
      rows = Math.ceil(cv.height / cw);
      var rand = rng(20261210);
      noise = new Array(cols * rows);
      for (var i = 0; i < noise.length; i++) noise[i] = rand();
      lastP = -1;
    }

    function progress() {
      var r = band.getBoundingClientRect(), vh = window.innerHeight || 1;
      return Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
    }

    function draw(force) {
      var p = reduce ? 0.5 : progress();
      if (!force && Math.abs(p - lastP) < 0.002) return;
      lastP = p;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = navy;
      for (var y = 0; y < rows; y++) {
        var f = rows > 1 ? y / (rows - 1) : 1;
        for (var x = 0; x < cols; x++) {
          var i = y * cols + x;
          var threshold = noise[i] * 0.8 + f * 0.2;
          if (p < threshold) ctx.fillRect(x * cw, y * cw, cw, cw);
        }
      }
    }

    function onScroll() {
      if (reduce || queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; draw(false); });
    }

    function refresh() { size(); draw(true); }
    refresh();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", refresh);
    window.addEventListener("load", refresh);
  })();

/* Technologies: vector icons are rasterized onto a fine 40x40 pixel grid, then shown with hard pixel edges. */
  (function () {
    var grid = document.getElementById("t-grid");
    var gridFe = document.getElementById("t-grid-fe");
    if (!grid || !gridFe) return;
    var SKILLS = [
      { name: "Python", kind: "language", level: 90, icon: "py" },
      { name: "FastAPI", kind: "framework", level: 85, icon: "fa" },
      { name: "Django", kind: "framework", level: 80, icon: "dj" },
      { name: "PostgreSQL", kind: "database", level: 80, icon: "pg" },
      { name: "Docker", kind: "devops", level: 70, icon: "dk" },
      { name: "Git", kind: "tooling", level: 85, icon: "git" },
      { name: "Linux", kind: "system", level: 75, icon: "lx" },
      { name: "LLMs & AI", kind: "ai", level: 75, icon: "ai" },
      { name: "HTML", kind: "markup", level: 90, icon: "html", fe: true },
      { name: "CSS", kind: "styling", level: 85, icon: "css", fe: true },
      { name: "JavaScript", kind: "language", level: 80, icon: "js", fe: true },
      { name: "React", kind: "library", level: 70, icon: "react", fe: true },
      { name: "TypeScript", kind: "language", level: 65, icon: "ts", fe: true },
      { name: "Tailwind CSS", kind: "framework", level: 75, icon: "tw", fe: true }
    ];
    var ART = {
      py: '<path fill="#3776ab" d="M15.9 3C10 3 10.4 5.6 10.4 5.6v2.7H16v.8H8.1S4 8.6 4 14.9s3.6 6.1 3.6 6.1h2.1v-2.9s-.1-3.6 3.5-3.6h6.1s3.4.1 3.4-3.3V6.4S23.2 3 15.9 3z"/><path fill="#fca311" d="M16.1 29c5.9 0 5.5-2.6 5.5-2.6v-2.7H16v-.8h7.9S28 23.4 28 17.1s-3.6-6.1-3.6-6.1h-2.1v2.9s.1 3.6-3.5 3.6h-6.1s-3.4-.1-3.4 3.3v5.5S8.8 29 16.1 29z"/><circle cx="13" cy="6.5" r="1.3" fill="#fff"/><circle cx="19" cy="25.5" r="1.3" fill="#fff"/>',
      fa: '<circle cx="16" cy="16" r="13.5" fill="#05998b"/><polygon fill="#fff" points="17.8,5.5 9,17.5 15,17.5 13.2,26.5 23,13.5 17,13.5"/>',
      dj: '<g fill="none" stroke="#44b78b" stroke-width="4"><circle cx="8.5" cy="19" r="4.5"/><path d="M21 12v12q0 4-5.5 4"/></g><g fill="#44b78b"><rect x="10.5" y="5" width="4" height="20.5"/><rect x="19" y="5" width="4" height="4"/></g>',
      pg: '<path fill="#336791" d="M4 8v16c0 2.8 5.4 5 12 5s12-2.2 12-5V8z"/><ellipse cx="16" cy="8" rx="12" ry="4.5" fill="#8fb8e8"/><g fill="none" stroke="#8fb8e8" stroke-width="1.8"><path d="M4 14c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5"/><path d="M4 20c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5"/></g>',
      dk: '<g fill="#8fd0ff"><rect x="5" y="13" width="4.3" height="4.3"/><rect x="10.3" y="13" width="4.3" height="4.3"/><rect x="15.6" y="13" width="4.3" height="4.3"/><rect x="10.3" y="8" width="4.3" height="4.3"/><rect x="15.6" y="8" width="4.3" height="4.3"/><rect x="15.6" y="3" width="4.3" height="4.3"/></g><path fill="#2496ed" d="M2 18.5h22c1-3 3-3.5 5-3 .5 1.5 0 3-1.5 4.2C25.5 25.5 19.5 28.5 12.5 27.5 6.5 26.5 3 22.5 2 18.5z"/>',
      git: '<rect x="5.5" y="5.5" width="21" height="21" rx="3" transform="rotate(45 16 16)" fill="#f05033"/><g stroke="#fff" stroke-width="1.8" fill="none"><path d="M14 9.5v13"/><path d="M14 19c0-3.5 6-1.5 6-4"/></g><g fill="#fff"><circle cx="14" cy="9.5" r="2.2"/><circle cx="14" cy="22.5" r="2.2"/><circle cx="20" cy="14.5" r="2.2"/></g>',
      lx: '<ellipse cx="16" cy="19" rx="10" ry="10.5" fill="#4a5160" stroke="#8a93a6" stroke-width="0.8"/><circle cx="16" cy="9.5" r="6.5" fill="#4a5160" stroke="#8a93a6" stroke-width="0.8"/><ellipse cx="16" cy="21.5" rx="6.2" ry="7.5" fill="#e5e5e5"/><circle cx="13.4" cy="8.6" r="1.7" fill="#fff"/><circle cx="18.6" cy="8.6" r="1.7" fill="#fff"/><circle cx="13.6" cy="8.8" r=".8" fill="#000"/><circle cx="18.4" cy="8.8" r=".8" fill="#000"/><polygon fill="#fca311" points="13,11.5 19,11.5 16,14.8"/><ellipse cx="10" cy="29.3" rx="4.2" ry="1.9" fill="#fca311"/><ellipse cx="22" cy="29.3" rx="4.2" ry="1.9" fill="#fca311"/>',
      html: '<path fill="#e44d26" d="M5 4l2.2 23L16 30l8.8-3L27 4z"/><path fill="#f16529" d="M16 27.6l7-2.3 1.9-20.3H16z"/><path fill="#fff" d="M10 9h12l-.3 3H13.2l.3 3h7.9l-.8 8.5-4.6 1.5-4.6-1.5-.3-3.5h3l.2 1.8 1.7.5 1.7-.5.2-2.3H10.8z"/>',
      css: '<path fill="#1572b6" d="M5 4l2.2 23L16 30l8.8-3L27 4z"/><path fill="#33a9dc" d="M16 27.6l7-2.3 1.9-20.3H16z"/><path fill="#fff" d="M10 9h12l-.3 3h-8l.3 3h7.4l-.8 8.5L16 25.5l-4.6-1.500-.3-3h3l.1 1.500L16 22.500l1.700-.5.2-2.400h-7z"/>',
      js: '<rect x="4" y="4" width="24" height="24" fill="#f7df1e"/><path d="M13 15v7q0 2.500-2.200 2.500T8.500 22.800" fill="none" stroke="#000" stroke-width="2.200"/><path d="M24.200 16.500c0-1.600-1.500-2.200-3-2.200s-3 .8-3 2.200 1.500 1.900 3 2.400 3 1 3 2.600-1.500 2.300-3 2.300-3-.8-3-2.300" fill="none" stroke="#000" stroke-width="1.900"/>',
      react: '<g fill="none" stroke="#61dafb" stroke-width="1.700"><ellipse cx="16" cy="16" rx="13" ry="5"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(120 16 16)"/></g><circle cx="16" cy="16" r="2.500" fill="#61dafb"/>',
      ts: '<rect x="3" y="3" width="26" height="26" rx="2" fill="#3178c6"/><path d="M7 14.500h9M11.500 14.500v10.500" stroke="#fff" stroke-width="2.400" fill="none"/><path d="M25.500 16.500c0-1.600-1.500-2.200-3-2.200s-3 .8-3 2.200 1.500 1.900 3 2.400 3 1 3 2.600-1.500 2.300-3 2.300-3-.8-3-2.300" fill="none" stroke="#fff" stroke-width="1.900"/>',
      tw: '<g fill="#38bdf8"><path transform="translate(3.400 -1)" d="M16 7c-3.600 0-5.900 1.800-6.800 5.400 1.400-1.800 2.900-2.500 4.700-2 1 .3 1.800 1 2.600 1.900 1.300 1.400 2.900 3.100 6.300 3.100 3.600 0 5.900-1.800 6.800-5.400-1.400 1.800-2.900 2.500-4.700 2-1-.3-1.800-1-2.600-1.900C21 8.700 19.400 7 16 7z"/><path transform="translate(-3.400 8)" d="M16 7c-3.600 0-5.900 1.800-6.800 5.400 1.400-1.800 2.900-2.500 4.700-2 1 .3 1.800 1 2.600 1.900 1.300 1.400 2.900 3.100 6.300 3.100 3.600 0 5.900-1.800 6.800-5.400-1.400 1.800-2.900 2.500-4.700 2-1-.3-1.800-1-2.600-1.900C21 8.700 19.400 7 16 7z"/></g>',
      ai: '<path fill="#fca311" d="M14 4c1 8 4 11 12 14-8 3-11 6-12 14-1-8-4-11-12-14 8-3 11-6 12-14z"/><path fill="#ffd27a" d="M26 1c.4 3 1.5 4 4.5 5-3 1-4.1 2-4.5 5-.4-3-1.5-4-4.5-5 3-1 4.1-2 4.5-5z"/>'
    };
    var N = 40;

    function pixelate(key, canvas) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="160" height="160">' + ART[key] + "</svg>";
      var img = new Image();
      img.onload = function () {
        var ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, N, N);
        ctx.drawImage(img, 0, 0, N, N);
        try {
          var d = ctx.getImageData(0, 0, N, N), px = d.data;
          for (var i = 0; i < px.length; i += 4) px[i + 3] = px[i + 3] >= 110 ? 255 : 0;
          ctx.putImageData(d, 0, 0);
        } catch (e) {}
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    var CELLS = 10, bars = [];
    SKILLS.forEach(function (s) {
      var card = document.createElement("div");
      card.className = "t-card";
      var cells = "";
      for (var i = 0; i < CELLS; i++) cells += "<i></i>";
      var cv = '<canvas class="px-ico" width="' + N + '" height="' + N + '" aria-hidden="true"></canvas>';
      var nm = '<div class="t-name">' + s.name.replace(/&/g, "&amp;") + '<span class="t-kind">' + s.kind + "</span></div>";
      if (s.fe) card.className = "t-card compact";
      card.innerHTML = (s.fe ? '<div class="t-top">' + cv + nm + "</div>" : cv + nm) +
        '<div class="t-bar" role="img" aria-label="' + s.name.replace(/&/g, "and") + " level " + s.level + ' percent">' +
        '<span class="br">[</span><span class="cells">' + cells + '</span><span class="br">]</span><span class="pct">0%</span></div>';
      (s.fe ? gridFe : grid).appendChild(card);
      pixelate(s.icon, card.querySelector("canvas"));
      bars.push({ el: card, level: s.level, cells: card.querySelectorAll(".cells i"), pct: card.querySelector(".pct"), done: false });
    });

    function setBar(b, p) {
      var on = Math.round(p / 100 * CELLS);
      for (var i = 0; i < CELLS; i++) b.cells[i].className = i < on ? "on" : "";
      b.pct.textContent = Math.round(p) + "%";
    }
    function run(b) {
      if (b.done) return;
      b.done = true;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { setBar(b, b.level); return; }
      var t0 = performance.now(), dur = 1200;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / dur);
        setBar(b, b.level * k);
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          bars.forEach(function (b) { if (b.el === e.target) run(b); });
        });
      }, { threshold: 0.4 });
      bars.forEach(function (b) { io.observe(b.el); });
    } else bars.forEach(function (b) { run(b); });
  })();

/* Navbar: on small screens all links sit behind one menu button. */
  (function () {
    var btn = document.getElementById("nav-toggle"), nav = document.querySelector(".nav"), ico = document.getElementById("nav-ico");
    if (!btn || !nav) return;
    function set(open) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      ico.textContent = open ? "✕" : "☰";
    }
    btn.addEventListener("click", function () { set(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) set(false); });
  })();

/* Projects: the PyCharm window grows to fill the screen, holds for a few scroll steps, then shrinks back. */
  (function () {
    var pin = document.getElementById("pj-pin"), stage = document.getElementById("pj-stage"), ide = document.getElementById("ide");
    if (!pin || !stage || !ide) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var on = false, W0 = 0, H0 = 0, queued = false;
    var root = document.documentElement;

    function measure() {
      var vw = root.clientWidth, vh = window.innerHeight;
      on = !reduce;
      pin.classList.remove("pj-on");
      ide.style.width = ""; ide.style.height = ""; ide.classList.remove("full");
      if (!on) return;
      W0 = ide.offsetWidth;
      H0 = Math.min(ide.offsetHeight, vh - 40);
      pin.classList.add("pj-on");
      update();
    }
    function update() {
      queued = false;
      if (!on) return;
      var vw = root.clientWidth, vh = window.innerHeight;
      var range = Math.max(1, pin.offsetHeight - vh);
      var p = Math.max(0, Math.min(1, -pin.getBoundingClientRect().top / range));
      var e = p < 0.28 ? p / 0.28 : (p < 0.72 ? 1 : (1 - p) / 0.28);
      e = e * e * (3 - 2 * e);
      ide.style.width = (W0 + (vw - W0) * e) + "px";
      ide.style.height = (H0 + (vh - H0) * e) + "px";
      ide.classList.toggle("full", e > 0.98);
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
  })();

/* Photo pixels reveal on load and cover again as each portrait scrolls out of view. */
  (function () {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var images = [].slice.call(document.querySelectorAll(".pixel-image"));
    if (reduce || !images.length) return;

    var duration = 1100, started = performance.now(), states = [], queued = false;

    function rng(seed) {
      return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function makeState(el, index) {
      var canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      el.appendChild(canvas);
      var state = {
        el: el, canvas: canvas, ctx: canvas.getContext("2d"),
        ranks: [], cols: 0, rows: 0, cell: 0, cover: "#14213d", lastCount: -1
      };
      state.seed = 20261210 + index * 977;
      return state;
    }

    function resize(state) {
      var rect = state.el.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.canvas.width = Math.max(1, Math.round(rect.width * dpr));
      state.canvas.height = Math.max(1, Math.round(rect.height * dpr));
      state.cell = Math.max(8, Math.round((rect.width < 600 ? 12 : 16) * dpr));
      state.cols = Math.ceil(state.canvas.width / state.cell);
      state.rows = Math.ceil(state.canvas.height / state.cell);
      state.cover = getComputedStyle(state.el).backgroundColor || "#14213d";
      var total = state.cols * state.rows, rand = rng(state.seed), cells = new Array(total);
      for (var i = 0; i < total; i++) cells[i] = { index: i, order: rand() };
      cells.sort(function (a, b) { return a.order - b.order; });
      state.ranks = new Array(total);
      for (var j = 0; j < total; j++) state.ranks[cells[j].index] = j;
      state.lastCount = -1;
    }

    function scrollProgress(state) {
      var rect = state.el.getBoundingClientRect(), vh = window.innerHeight || 1;
      if (state.el.classList.contains("photo-pixel")) {
        return rect.height ? Math.max(0, Math.min(1, rect.bottom / rect.height)) : 0;
      }
      var amount = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
      return rect.height ? Math.max(0, Math.min(1, amount / rect.height)) : 0;
    }

    function draw(state, progress) {
      var total = state.cols * state.rows;
      var revealed = Math.floor(Math.max(0, Math.min(1, progress)) * total);
      if (revealed === state.lastCount) return;
      state.lastCount = revealed;
      var ctx = state.ctx;
      ctx.clearRect(0, 0, state.canvas.width, state.canvas.height);
      ctx.fillStyle = state.cover;
      for (var i = 0; i < total; i++) {
        if (state.ranks[i] >= revealed) {
          var x = (i % state.cols) * state.cell;
          var y = Math.floor(i / state.cols) * state.cell;
          ctx.fillRect(x, y, state.cell, state.cell);
        }
      }
    }

    function currentProgress(state, now) {
      var loadProgress = Math.max(0, Math.min(1, (now - started) / duration));
      return Math.min(scrollProgress(state), loadProgress);
    }

    images.forEach(function (el, index) { states.push(makeState(el, index)); });

    function update(now) {
      states.forEach(function (state) {
        draw(state, currentProgress(state, now));
      });
      if (now - started < duration) requestAnimationFrame(update);
    }

    function onScroll() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        var now = performance.now();
        states.forEach(function (state) { draw(state, currentProgress(state, now)); });
      });
    }

    function onResize() {
      states.forEach(resize);
      onScroll();
    }

    states.forEach(function (state) {
      resize(state);
      draw(state, 0);
    });
    requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onResize);
  })();

/* Contact postcard: composes the message text, copies it, and builds the mail link. Nothing is sent from the page. */
  (function () {
    var card = document.getElementById("ct-card");
    if (!card) return;
    function $(id) { return document.getElementById(id); }
    var email = card.getAttribute("data-email") || "";
    [].forEach.call(card.querySelectorAll("[data-fill=email]"), function (el) { el.textContent = email; });
    var phone = card.getAttribute("data-phone") || "";
    [].forEach.call(card.querySelectorAll("[data-fill=phone]"), function (el) { el.textContent = phone; });
    var waEl = $("ct-wa"), telEl = $("ct-tel"), gmEl = $("ct-gm");
    if (waEl) waEl.setAttribute("href", "https://wa.me/" + phone.replace(/\D/g, ""));
    if (telEl) telEl.setAttribute("href", "tel:" + phone.replace(/[^\d+]/g, ""));
    if (gmEl) gmEl.setAttribute("href", "https://mail.google.com/mail/?view=cm&to=" + encodeURIComponent(email));

    var nameEl = $("ct-name"), replyEl = $("ct-reply"), textEl = $("ct-text");
    var note = $("ct-note"), send = $("ct-send"), copyBtn = $("ct-copy");
    var copyMail = $("ct-copy-email"), fb = $("ct-fallback"), form = $("ct-form");
    var DEFAULT_NOTE = "", timer = 0;

    function parts() {
      var name = nameEl.value.trim(), reply = replyEl.value.trim(), msg = textEl.value.trim();
      var sign = [];
      if (name) sign.push(name);
      if (reply) sign.push("Reply to: " + reply);
      return {
        subject: "Hello" + (name ? " from " + name : ""),
        body: (msg || "Hi,") + (sign.length ? "\n\n" + sign.join("\n") : "")
      };
    }

    var VIA = {
      wa: { label: "WhatsApp", note: "Opens WhatsApp with your message ready. Press send there to finish." },
      gmail: { label: "Gmail", note: "Opens a Gmail draft addressed to me with your message ready. Press send there to finish." },
      mail: { label: "your mail app", note: "Opens a draft in your mail app. If nothing opens, copy the message instead." }
    };
    function via() {
      var r = card.querySelector("input[name=via]:checked");
      return r ? r.value : "wa";
    }
    function refresh() {
      var p = parts(), v = via(), href;
      if (v === "wa") href = "https://wa.me/" + phone.replace(/\D/g, "") + "?text=" + encodeURIComponent(p.body);
      else if (v === "gmail") href = "https://mail.google.com/mail/?view=cm&to=" + encodeURIComponent(email) + "&su=" + encodeURIComponent(p.subject) + "&body=" + encodeURIComponent(p.body);
      else href = "mailto:" + email + "?subject=" + encodeURIComponent(p.subject) + "&body=" + encodeURIComponent(p.body);
      send.setAttribute("href", href);
      if (v === "mail") send.removeAttribute("target"); else send.setAttribute("target", "_blank");
      DEFAULT_NOTE = VIA[v].note;
      if (!timer) note.textContent = DEFAULT_NOTE;
    }

    function say(text, ms) {
      note.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(function () { timer = 0; note.textContent = DEFAULT_NOTE; }, ms || 4000);
    }

    function copyText(text, okMsg) {
      function manual() {
        fb.hidden = false;
        fb.value = text;
        fb.focus();
        fb.select();
        say("Copying is blocked here. The text is selected below. Press Ctrl+C or Cmd+C.", 9000);
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { fb.hidden = true; say(okMsg); }, manual);
        } else { manual(); }
      } catch (e) { manual(); }
    }

    copyBtn.addEventListener("click", function () {
      var p = parts();
      copyText("To: " + email + "\nSubject: " + p.subject + "\n\n" + p.body, "Message copied. Paste it into your mail app.");
    });
    copyMail.addEventListener("click", function () { copyText(email, "Email address copied."); });
    form.addEventListener("submit", function (e) { e.preventDefault(); send.click(); });
    [nameEl, replyEl, textEl].forEach(function (el) { el.addEventListener("input", refresh); });
    [].forEach.call(card.querySelectorAll("input[name=via]"), function (el) { el.addEventListener("change", function () { clearTimeout(timer); timer = 0; refresh(); }); });
    send.addEventListener("click", function () {
      refresh();
      say("Opening " + VIA[via()].label + ". Press send there to finish. If nothing opened, use the copy link below.", 7000);
    });
    refresh();
  })();
