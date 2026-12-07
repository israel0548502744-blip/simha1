/* ==========================================================
   SITE CONFIG: contact details
   ========================================================== */
const SITE_CONFIG = {
  // WhatsApp number in international format, digits only
  whatsapp: "972557244525",
  email: "sisidigital.bh@gmail.com",
};

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- hero video: skip on data-saver / reduced motion (poster stays) ---------- */
  const heroVideo = $(".hero-video");
  if (heroVideo) {
    const saveData = navigator.connection && navigator.connection.saveData;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (saveData || reduceMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    } else {
      heroVideo.play().catch(() => {}); // some browsers need an explicit play() for muted autoplay
    }
  }

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- header background + sticky mobile CTA ---------- */
  const header = $(".site-header");
  const stickyCta = $(".sticky-cta");
  const hero = $(".hero");
  const contact = $("#contact");
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 30);
    const pastHero = y > hero.offsetHeight * 0.6;
    const atContact = contact.getBoundingClientRect().top < window.innerHeight * 0.85;
    stickyCta.classList.toggle("show", pastHero && !atContact);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const toggle = $("#menu-toggle");
  const nav = $("#main-nav");
  const overlay = $("#nav-overlay");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    overlay.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "סגירת תפריט" : "פתיחת תפריט");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  overlay.addEventListener("click", () => setMenu(false));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  /* ---------- audience tabs ---------- */
  // two booking cards (lecture / social action), each with its own options and details form
  const typeRadios = () => $$('.book-card input[name="type"]');
  const findRadio = (value) => typeRadios().find((r) => r.value === value);
  const book = $("#book");
  if (book) book.classList.add("js-pick");
  // the details form of a card opens only once an option in that card is picked
  // "לחצו לפרטים": opens a card's options; picking an option then opens its details form
  const setOpen = (card, on) => {
    card.classList.toggle("open", on);
    const b = $(".pick-toggle", card);
    if (b) b.setAttribute("aria-expanded", String(on));
  };
  $$(".book-card .pick-toggle").forEach((b) => b.addEventListener("click", () => {
    const card = b.closest(".book-card");
    setOpen(card, !card.classList.contains("open"));
  }));
  const openCard = (radio, scroll) => {
    const card = radio.form;
    setOpen(card, true);
    const first = !card.classList.contains("picked");
    card.classList.add("picked");
    if (scroll && first) requestAnimationFrame(() => scrollToEl($(".book-fields", card), 90));
  };
  typeRadios().forEach((r) => r.addEventListener("change", () => {
    r.form.dataset.picked = "1";
    openCard(r, window.matchMedia("(max-width: 960px)").matches);
  }));
  const scrollToEl = (el, extra = 0) => {
    const top = el.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 16 - extra;
    window.scrollTo({ top, behavior: "smooth" });
  };
  $$("[data-open]").forEach((a) => a.addEventListener("click", (e) => {
    const c = document.getElementById(a.dataset.open);
    if (!c) return;
    e.preventDefault(); setOpen(c, true); scrollToEl(c);
  }));
  $$(".to-social").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); const c = $("#form-social"); setOpen(c, true); scrollToEl(c); }));
  $$("[data-tabs]").forEach((group) => {
    const tabs = $$("[data-tab]", group);
    const panels = $$("[data-panel]", group);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
      // the audience chosen here is already ticked in the booking form (unless the visitor picked one there)
      const cta = $(`[data-panel="${tab.dataset.tab}"] [data-audience]`, group);
      const radio = cta && findRadio(cta.dataset.audience);
      if (radio && radio.form.dataset.picked !== "1") { radio.checked = true; openCard(radio, false); }
    };
    group.selectTab = select;
    tabs.forEach((t, i) => {
      t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
      t.addEventListener("click", () => {
        select(t);
        // keep the address shareable: www.simchalavi.com/#hr opens on this audience
        if (t.dataset.hash) history.replaceState(null, "", "#" + t.dataset.hash);
      });
      t.addEventListener("keydown", (e) => {
        // RTL: ArrowLeft moves forward
        const step = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });

  /* ---------- direct link per audience: #hr #edu #gov #youth ---------- */
  const lecture = $("#lecture [data-tabs]");
  const audTab = (hash) => lecture && $$("[data-hash]", lecture).find((t) => t.dataset.hash === hash);
  const openAudience = (hash, behavior) => {
    const tab = audTab(hash);
    if (!tab) return false;
    lecture.selectTab(tab);
    const box = $(".tabs", lecture);
    const top = box.getBoundingClientRect().top + window.scrollY - header.offsetHeight - 24;
    window.scrollTo({ top, behavior });
    return true;
  };
  $$('a[href^="#"]').forEach((a) => {
    const hash = a.getAttribute("href").slice(1);
    if (!audTab(hash)) return;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      history.pushState(null, "", "#" + hash);
      openAudience(hash, "smooth");
    });
  });
  window.addEventListener("hashchange", () => openAudience(location.hash.slice(1), "smooth"));
  const startHash = location.hash.slice(1);
  if (audTab(startHash)) {
    lecture.selectTab(audTab(startHash));
    const jump = () => openAudience(startHash, "instant");
    if (document.readyState === "complete") jump(); else window.addEventListener("load", jump, { once: true });
  }

  /* ---------- "להזמנת הרצאה": straight to the details fields of the lecture form ---------- */
  const goFields = (card) => {
    const f = $(".book-fields", card) || card;
    requestAnimationFrame(() => {
      scrollToEl(f);
      setTimeout(() => { const n = card.elements.name; if (n && !n.value) n.focus({ preventScroll: true }); }, 650);
    });
  };
  $$("[data-book]").forEach((a) => a.addEventListener("click", (e) => {
    const card = $("#form-lecture");
    if (!card) return;
    e.preventDefault();
    setOpen(card, true);
    card.classList.add("picked");
    goFields(card);
  }));

  /* ---------- buttons that preselect the audience in the form ---------- */
  $$("[data-audience]").forEach((a) =>
    a.addEventListener("click", (e) => {
      const radio = findRadio(a.dataset.audience);
      if (!radio) return;
      e.preventDefault();
      radio.checked = true;
      openCard(radio, false);
      const msg = radio.form.elements.message;
      if (msg && a.dataset.msg && (!msg.value.trim() || msg.dataset.auto === "1")) { msg.value = a.dataset.msg; msg.dataset.auto = "1"; }
      goFields(radio.form);
    })
  );

  /* ---------- contact forms ---------- */
  const KIND = {
    lecture: { hello: "היי שמחה, אשמח לפרטים על הרצאה 🙂", subject: "הזמנת הרצאה | שמחה לביא", type: "קהל" },
    social: { hello: "היי שמחה, אשמח לדבר על שיתוף פעולה / עשייה חברתית 🙂", subject: "שיתוף פעולה / עשייה חברתית | שמחה לביא", type: "פרויקט" },
  };
  $$(".book-card").forEach((form) => {
    const kind = KIND[form.dataset.kind] || KIND.lecture;
    const status = $(".form-status", form);
    const collect = () => {
      const d = Object.fromEntries(new FormData(form).entries());
      const nameBad = !String(d.name || "").trim();
      const phoneBad = String(d.phone || "").replace(/\D/g, "").length < 9;
      const email = String(d.email || "").trim();
      const emailBad = !!email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      form.elements.name.closest(".field").classList.toggle("invalid", nameBad);
      form.elements.phone.closest(".field").classList.toggle("invalid", phoneBad);
      form.elements.email.closest(".field").classList.toggle("invalid", emailBad);
      if (nameBad || phoneBad) {
        status.textContent = nameBad ? "נא למלא שם וטלפון כדי שנוכל לחזור אליכם." : "נראה שמספר הטלפון חסר או קצר מדי.";
        (nameBad ? form.elements.name : form.elements.phone).focus();
        return null;
      }
      if (emailBad) {
        status.textContent = "נראה שכתובת הדוא״ל לא תקינה.";
        form.elements.email.focus();
        return null;
      }
      return [
        kind.hello,
        `שם: ${d.name}`,
        d.org && `ארגון / חברה: ${d.org}`,
        d.role && `תפקיד: ${d.role}`,
        `טלפון: ${d.phone}`,
        email && `דוא״ל: ${email}`,
        d.type && `${kind.type}: ${d.type}`,
        d.size && `מספר משתתפים משוער: ${d.size}`,
        d.date && `מועד מבוקש: ${d.date}`,
        d.message && `פרטים נוספים: ${d.message}`,
      ].filter(Boolean).join("\n");
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = collect();
      if (!text) return;
      status.textContent = "פותחים וואטסאפ...";
      window.open(`https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
    $("[data-send-email]", form).addEventListener("click", () => {
      const text = collect();
      if (!text) return;
      status.textContent = "פותחים את תוכנת המייל...";
      window.location.href = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(kind.subject)}&body=${encodeURIComponent(text)}`;
    });
  });

  /* ---------- intro slideshow ---------- */
  const show = $("[data-show]");
  if (show) {
    const slides = Array.from(show.querySelectorAll(".slide"));
    const bars = Array.from(show.querySelectorAll(".show-bar button"));
    let cur = 0;
    show.classList.add("is-first");
    const paint = () => bars.forEach((b, k) => {
      b.classList.toggle("done", k < cur);
      b.classList.remove("on");
      b.toggleAttribute("aria-current", k === cur);
    });
    const restartBar = () => { const b = bars[cur]; void b.offsetWidth; b.classList.add("on"); };
    const go = (n) => {
      n = (n + slides.length) % slides.length;
      show.classList.remove("is-first");
      slides.forEach((s) => s.classList.remove("is-prev"));
      slides[cur].classList.remove("is-on");
      if (n !== cur) slides[cur].classList.add("is-prev");
      const s = slides[n];
      void s.offsetWidth; // restart the entry animation
      s.classList.add("is-on");
      cur = n;
      paint(); restartBar();
    };
    bars.forEach((b, k) => {
      b.addEventListener("click", () => go(k));
      b.querySelector("i").addEventListener("animationend", () => { if (b.classList.contains("on")) go(cur + 1); });
    });
    // swipe on touch screens
    let x0 = null;
    show.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    show.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    });
    // run only while on screen
    show.classList.add("paused");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => show.classList.toggle("paused", !e.isIntersecting)), { threshold: 0.3 }).observe(show);
    } else show.classList.remove("paused");
    paint(); restartBar();
  }

})();
