/**
 * APP.JS – Access control, gallery, player, lightbox
 * ==================================================
 * Load after videos-db.js
 */

(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const store = sessionStorage;
  const local = localStorage;

  const STORE_KEY = "videoVault.v2";
  const SESSION_MINUTES = 120;
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_SECONDS = 60;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(iso) {
    if (!iso) return "";
    try {
      return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
        year: "numeric", month: "short", day: "numeric"
      });
    } catch { return iso; }
  }

  /* ---------- Persistent state (used codes + mystery unlocked) ---------- */
  function loadState() {
    try {
      const s = JSON.parse(local.getItem(STORE_KEY) || "{}");
      return {
        usedCodes: Array.isArray(s.usedCodes) ? s.usedCodes : [],
        mysteryUnlocked: !!s.mysteryUnlocked
      };
    } catch {
      return { usedCodes: [], mysteryUnlocked: false };
    }
  }
  function saveState(state) {
    try { local.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  let state = loadState();

  /* ---------- Session helpers ---------- */
  function getSession() {
    try {
      const s = JSON.parse(store.getItem("session") || "null");
      if (s && s.exp > Date.now()) return s;
    } catch (e) {}
    return null;
  }
  function setSession(user, isAdmin = false) {
    store.setItem("session", JSON.stringify({
      user,
      admin: !!isAdmin,
      exp: Date.now() + SESSION_MINUTES * 60000
    }));
  }
  function clearSession() {
    store.removeItem("session");
  }
  function isAgeOk() {
    return store.getItem("ageOK") === "1";
  }
  function setAgeOk() {
    store.setItem("ageOK", "1");
  }

  /* ---------- Lightbox ---------- */
  const Lightbox = {
    el: null, img: null, caption: null, counter: null, items: [], index: 0,
    init() {
      if (this.el) return;
      this.el = document.createElement("div");
      this.el.className = "lightbox";
      this.el.setAttribute("role", "dialog");
      this.el.setAttribute("aria-modal", "true");
      this.el.innerHTML = `
        <button class="lb-close" aria-label="Close">&times;</button>
        <button class="lb-prev" aria-label="Previous">‹</button>
        <button class="lb-next" aria-label="Next">›</button>
        <div class="lb-stage">
          <img class="lb-img" alt="">
          <div class="lb-meta">
            <span class="lb-caption"></span>
            <span class="lb-counter"></span>
          </div>
        </div>`;
      document.body.appendChild(this.el);
      this.img = $(".lb-img", this.el);
      this.caption = $(".lb-caption", this.el);
      this.counter = $(".lb-counter", this.el);
      $(".lb-close", this.el).onclick = () => this.close();
      $(".lb-prev", this.el).onclick = () => this.show(this.index - 1);
      $(".lb-next", this.el).onclick = () => this.show(this.index + 1);
      this.el.onclick = e => { if (e.target === this.el) this.close(); };
      document.addEventListener("keydown", e => {
        if (!this.el.classList.contains("open")) return;
        if (e.key === "Escape") this.close();
        if (e.key === "ArrowLeft") this.show(this.index - 1);
        if (e.key === "ArrowRight") this.show(this.index + 1);
      });
    },
    open(items, start = 0) {
      this.init();
      this.items = items.filter(Boolean);
      if (!this.items.length) return;
      this.show(start);
      this.el.classList.add("open");
      document.body.style.overflow = "hidden";
    },
    show(i) {
      if (!this.items.length) return;
      this.index = (i + this.items.length) % this.items.length;
      const item = this.items[this.index];
      this.img.src = item.src;
      this.img.alt = item.alt || "";
      this.caption.textContent = item.caption || "";
      this.counter.textContent = `${this.index + 1} / ${this.items.length}`;
    },
    close() {
      this.el.classList.remove("open");
      document.body.style.overflow = "";
      this.img.src = "";
    }
  };

  /* ---------- Image gallery renderer ---------- */
  function renderImageGallery(container, paths, title) {
    if (!container) return;
    container.innerHTML = "";
    if (!paths || !paths.length) {
      container.innerHTML = `<p class="empty-gallery">No gallery images for this video.</p>`;
      return;
    }
    const grid = document.createElement("div");
    grid.className = "img-grid";
    const items = paths.map((src, i) => ({
      src,
      alt: `${title || "Gallery"} – ${i + 1}`,
      caption: `${title || "Gallery"} (${i + 1}/${paths.length})`
    }));
    items.forEach((item, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "img-card";
      btn.innerHTML = `<img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy" draggable="false">`;
      btn.onclick = () => Lightbox.open(items, i);
      grid.appendChild(btn);
    });
    container.appendChild(grid);
  }

  /* ---------- Video card ---------- */
  function createVideoCard(video) {
    const a = document.createElement("a");
    a.className = "vid-card";
    a.href = `player.html?id=${encodeURIComponent(video.id)}`;
    a.dataset.id = video.id;
    a.dataset.type = video.type;
    const thumb = video.thumb || (video.gallery && video.gallery[0]) || "";
    const label = video.type === "mystery" ? "Mystery" : "Monthly";
    a.innerHTML = `
      <div class="thumb">
        ${thumb ? `<img src="${esc(thumb)}" alt="" loading="lazy" draggable="false">` : ""}
        <div class="play-icon"></div>
        <span class="badge ${video.type}">${label}</span>
      </div>
      <div class="meta">
        <h3>${esc(video.title)}</h3>
        <p class="creator">${esc(video.creator || "")}</p>
        <p class="desc">${esc(video.description || "")}</p>
      </div>`;
    return a;
  }

  /* ---------- Render accessible galleries ---------- */
  function renderGalleries() {
    const monthlyEl = $("#monthlyGrid");
    const mysteryEl = $("#mysteryGrid");
    const freeEl = $("#freeGrid");
    const monthlySec = $("#monthlySection");
    const mysterySec = $("#mysterySection");
    const freeSec = $("#freeSection");
    const session = getSession();
    const isAdmin = session && session.admin;
    const hasMystery = state.mysteryUnlocked || isAdmin;

    // Free section – always visible after age gate
    if (freeSec) {
      freeSec.classList.remove("hidden");
      if (freeEl && typeof getFreeVideos === "function") {
        freeEl.innerHTML = "";
        const list = getFreeVideos();
        if (!list.length) {
          freeEl.innerHTML = `<div class="empty">No free videos this month.</div>`;
        } else {
          list.forEach(v => freeEl.appendChild(createVideoCard(v)));
        }
      }
    }

    // Monthly – login required (or admin)
    if (monthlySec) {
      monthlySec.classList.toggle("hidden", !session);
      if (session && monthlyEl) {
        monthlyEl.innerHTML = "";
        // Use the month-stable selection of max 6 videos
        const list = (typeof getMonthlyVideosForThisMonth === "function")
          ? getMonthlyVideosForThisMonth()
          : getActiveVideos("monthly");
        if (!list.length) {
          monthlyEl.innerHTML = `<div class="empty">No monthly videos available.</div>`;
        } else {
          list.forEach(v => monthlyEl.appendChild(createVideoCard(v)));
        }
      }
    }

    // Mystery – code or admin
    if (mysterySec) {
      mysterySec.classList.toggle("hidden", !hasMystery);
      if (hasMystery && mysteryEl) {
        mysteryEl.innerHTML = "";
        const list = (typeof getMysteryVideos === "function")
          ? getMysteryVideos()
          : getActiveVideos("mystery");
        if (!list.length) {
          mysteryEl.innerHTML = `<div class="empty">No mystery videos available.</div>`;
        } else {
          list.forEach(v => mysteryEl.appendChild(createVideoCard(v)));
        }
      }
    }

    // Header status
    const who = $("#whoName");
    if (who) {
      if (isAdmin) who.textContent = "Admin – full access";
      else if (session) who.textContent = "Signed in as " + session.user;
      else if (hasMystery) who.textContent = "Mystery unlocked";
      else who.textContent = "Free access";
    }
  }

  /* ---------- UI step control (index page) ---------- */
  function step() {
    const age = isAgeOk();
    const session = getSession();
    const isAdmin = session && session.admin;
    const hasMystery = state.mysteryUnlocked || isAdmin;

    // Age gate is the only blocking overlay
    $("#ageGate")?.classList.toggle("hidden", age);

    // Main app (including free videos) is always shown after age verification
    $("#app")?.classList.toggle("hidden", !age);

    // Login / code panel is optional and non-blocking.
    // Hide it once the user has either logged in or unlocked mystery.
    const accessPanel = $("#accessPanel");
    if (accessPanel) {
      accessPanel.classList.toggle("hidden", !!(session || hasMystery));
    }

    if (age) {
      renderGalleries();
    }
  }

  /* ---------- Age gate ---------- */
  function initAgeGate() {
    const check = $("#ageCheck");
    const enter = $("#ageEnter");
    const leave = $("#ageLeave");
    if (!check || !enter) return;
    check.addEventListener("change", e => {
      enter.disabled = !e.target.checked;
    });
    enter.addEventListener("click", () => {
      setAgeOk();
      step();
    });
    leave?.addEventListener("click", () => {
      location.href = "https://www.google.com";
    });
  }

  /* ---------- Member login ---------- */
  let fails = 0, lockedUntil = 0;
  function initLogin() {
    const form = $("#loginForm");
    if (!form) return;
    form.addEventListener("submit", e => {
      e.preventDefault();
      const err = $("#loginErr");
      if (Date.now() < lockedUntil) {
        err.textContent = "Too many attempts. Try again in " +
          Math.ceil((lockedUntil - Date.now()) / 1000) + "s.";
        return;
      }
      const u = $("#u").value.trim().toLowerCase();
      const p = $("#p").value;
      const m = MEMBERS.find(x => x.user.toLowerCase() === u && x.pass === p);
      if (!m) {
        fails++;
        if (fails >= MAX_ATTEMPTS) {
          lockedUntil = Date.now() + LOCKOUT_SECONDS * 1000;
          fails = 0;
          err.textContent = "Too many attempts. Locked for " + LOCKOUT_SECONDS + " seconds.";
        } else {
          err.textContent = "Incorrect username or password.";
        }
        return;
      }
      if (m.expires && new Date() > new Date(m.expires + "T23:59:59")) {
        err.textContent = "This membership has expired. Please renew.";
        return;
      }
      setSession(m.user, !!m.admin);
      $("#p").value = "";
      err.textContent = "";
      step();
    });
  }

  /* ---------- Mystery code entry ---------- */
  function initCodeForm() {
    const form = $("#codeForm");
    if (!form) return;
    form.addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#codeMsg");
      const raw = $("#codeInput").value;
      const code = normaliseCode(raw);
      if (!code) {
        msg.textContent = "Please enter a code.";
        msg.className = "msg bad";
        return;
      }
      if (!VALID_CODES.has(code)) {
        msg.textContent = "That code isn't valid. Check it and try again.";
        msg.className = "msg bad";
        return;
      }
      // Monthly expiry check
      if (typeof ACCESS_EXPIRES !== "undefined") {
        if (new Date() > new Date(ACCESS_EXPIRES + "T23:59:59")) {
          msg.textContent = "This month's codes have expired. New codes will be issued next month.";
          msg.className = "msg bad";
          return;
        }
      }
      if (state.usedCodes.includes(code)) {
        msg.textContent = "That code has already been used.";
        msg.className = "msg bad";
        return;
      }
      // Accept code
      state.usedCodes.push(code);
      state.mysteryUnlocked = true;
      saveState(state);
      $("#codeInput").value = "";
      msg.textContent = "Code accepted! Mystery videos are now unlocked.";
      msg.className = "msg good";
      step();
    });
  }

  /* ---------- Logout ---------- */
  function initLogout() {
    $("#logout")?.addEventListener("click", () => {
      clearSession();
      // Keep mystery unlock (it is code-based, not login-based)
      step();
    });
  }

  /* ---------- Player page access check ---------- */
  function initPlayerPage() {
    const params = new URLSearchParams(location.search);
    const id = params.get("id");
    const video = id ? getVideoById(id) : null;

    const blocked = $("#blocked");
    const app = $("#app");

    if (!video) {
      blocked?.classList.remove("hidden");
      app?.classList.add("hidden");
      return;
    }

    // Access rules
    const session = getSession();
    const isAdmin = session && session.admin;
    const hasMystery = state.mysteryUnlocked || isAdmin;
    let allowed = false;

    if (isAdmin) {
      allowed = true;                         // Admin can watch everything
    } else if (video.type === "free") {
      allowed = true;                         // Free videos – no login needed
    } else if (video.type === "monthly") {
      allowed = !!session;
    } else if (video.type === "mystery") {
      allowed = hasMystery;
    }

    if (!allowed) {
      blocked?.classList.remove("hidden");
      if (blocked) {
        let reason = "You need the correct access to view this video.";
        if (video.type === "monthly") reason = "You need to log in with a member account to watch monthly videos.";
        else if (video.type === "mystery") reason = "You need to unlock Mystery content with a valid code first.";
        blocked.innerHTML = `
          <h2>Access required</h2>
          <p>${reason}</p>
          <p><a href="index.html">← Go back</a></p>`;
      }
      app?.classList.add("hidden");
      return;
    }

    blocked?.classList.add("hidden");
    app?.classList.remove("hidden");

    $("#title") && ($("#title").textContent = video.title);
    $("#desc") && ($("#desc").textContent = video.description || "");
    $("#creator") && ($("#creator").textContent = video.creator ? "by " + video.creator : "");
    $("#expires") && ($("#expires").textContent = video.expires ? "Available until " + formatDate(video.expires) : "");
    document.title = video.title + " – Video Vault";

    const v = $("#v");
    if (v) {
      v.src = video.video;
      if (video.thumb) v.poster = video.thumb;
      v.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback");
      v.disablePictureInPicture = true;
    }

    renderImageGallery($("#gallery"), video.gallery, video.title);

    // Light protection
    ["contextmenu", "dragstart"].forEach(ev =>
      document.addEventListener(ev, e => e.preventDefault())
    );
  }

  /* ---------- Index page bootstrap ---------- */
  function initIndexPage() {
    initAgeGate();
    initLogin();
    initCodeForm();
    initLogout();
    step();

    // Session expiry check
    setInterval(() => {
      if (store.getItem("session") && !getSession()) step();
    }, 30000);
  }

  /* ---------- Public + auto init ---------- */
  window.VideoVault = {
    Lightbox,
    renderImageGallery,
    step,
    getSession,
    isMysteryUnlocked: () => state.mysteryUnlocked
  };

  document.addEventListener("DOMContentLoaded", () => {
    if ($("#v") || $("#player-root")) {
      initPlayerPage();
    } else {
      initIndexPage();
    }
  });
})();
