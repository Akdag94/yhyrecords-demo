/* YHY Records — etkileşimler. Bağımlılık yok. */
(() => {
  "use strict";
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fareVar = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let VERI = { sarkilar: [] };
  try { VERI = JSON.parse(document.getElementById("veri").textContent); } catch (e) {}
  const sarki = Object.fromEntries(VERI.sarkilar.map((s) => [s.slug, s]));

  /* Başlıkları kelimelere böl: her kelime kendi maskesinden yukarı kayar. */
  function bol(el, gecikmeBas = 0, adim = 0.06) {
    const kelimeler = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.textContent = "";
    kelimeler.forEach((k, i) => {
      const dis = document.createElement("span"), ic = document.createElement("span");
      dis.className = "k"; dis.setAttribute("aria-hidden", "true");
      const g = (gecikmeBas + i * adim).toFixed(2) + "s";
      ic.textContent = k; ic.style.transitionDelay = g; ic.style.animationDelay = g;
      dis.appendChild(ic); el.appendChild(dis);
      if (i < kelimeler.length - 1) el.appendChild(document.createTextNode(" "));
    });
  }
  bol($(".hero-baslik"), 0.9, 0.07);
  $$("[data-bol]").forEach((el) => bol(el, 0, 0.05));

  /* Kaydırınca belirme */
  const gozcu = new IntersectionObserver(
    (girdiler) => girdiler.forEach((g) => {
      if (!g.isIntersecting) return;
      g.target.classList.add("in");
      gozcu.unobserve(g.target);
      if (g.target.dataset.say !== undefined) say(g.target);
    }),
    { rootMargin: "0px 0px -12% 0px" }
  );
  $$("[data-r], [data-bol]").forEach((el) => {
    const kardesler = el.parentElement ? $$(":scope > [data-r]", el.parentElement) : [];
    const sira = kardesler.indexOf(el);
    if (sira > 0) el.style.setProperty("--gecikme", Math.min(sira, 6) * 0.06 + "s");
    gozcu.observe(el);
  });

  /* Sayaçlar */
  const tr = (n, ondalik) => n.toLocaleString("tr-TR", { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik });
  function say(el) {
    const hedef = parseFloat(el.dataset.say), son = el.dataset.son || "";
    const ondalik = (el.dataset.say.split(".")[1] || "").length;
    if (azHareket) return;
    const t0 = performance.now(), sure = 1600;
    const adim = (t) => {
      const p = Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - p, 4);
      el.textContent = tr(hedef * e, ondalik) + son;
      if (p < 1) requestAnimationFrame(adim);
    };
    requestAnimationFrame(adim);
  }
  $$("[data-say]").forEach((el) => gozcu.observe(el));

  /* Üst çubuk: aşağı inerken gizlen, yukarı çıkınca gel; ilerleme çizgisi */
  const ust = $("#ust"), ilerleme = $("#ilerleme");
  let sonY = 0, menuAcik = false;
  const bolumler = $$("main section[id], footer[id]");
  const menuLinkleri = $$(".ust-menu a");
  function kaydir() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    ust.classList.toggle("dolu", y > 40);
    if (!menuAcik) ust.classList.toggle("gizli", y > sonY && y > 400);
    sonY = y;
    ilerleme.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    let aktif = "";
    for (const b of bolumler) if (b.getBoundingClientRect().top < innerHeight * 0.4) aktif = b.id;
    menuLinkleri.forEach((a) => a.classList.toggle("aktif", a.getAttribute("href") === "#" + aktif));
  }

  /* Paralaks + kurucu adları kayması + giriş logosu */
  const paralaks = $$("[data-paralaks] img");
  const kayanlar = $$("[data-kay]");
  const hero = $("#hero"), logo = $("#logo3b");
  let bekliyor = false;
  function kare() {
    bekliyor = false;
    kaydir();
    if (azHareket) return;
    const vh = innerHeight;
    paralaks.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
      img.style.setProperty("--p", (-8 + p * 14).toFixed(2) + "%");
    });
    kayanlar.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top - vh / 2) / vh;
      const yon = el.closest(".ters") ? -1 : 1;
      el.style.setProperty("--k", (p * 5 * yon).toFixed(2) + "vw");
    });
    const hy = scrollY;
    if (hy < vh) {
      logo.parentElement.style.transform = `translateY(${hy * 0.25}px) scale(${1 - hy / vh * 0.12})`;
      logo.parentElement.style.opacity = String(1 - hy / vh * 0.9);
    }
  }
  addEventListener("scroll", () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } }, { passive: true });
  addEventListener("resize", () => requestAnimationFrame(kare));
  kare();

  /* Giriş logosu imlece göre eğilir, parıltı imleçle kayar */
  if (!azHareket) {
    if (fareVar) {
      hero.addEventListener("pointermove", (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        logo.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
        logo.style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
        logo.style.setProperty("--sx", (100 - (x + 0.5) * 120).toFixed(1) + "%");
        hero.style.setProperty("--mx", (e.clientX / innerWidth * 100).toFixed(1) + "%");
        hero.style.setProperty("--my", (e.clientY / innerHeight * 100).toFixed(1) + "%");
      });
      hero.addEventListener("pointerleave", () => { logo.style.setProperty("--ry", "0deg"); logo.style.setProperty("--rx", "0deg"); });
    } else {
      /* Dokunmatikte yavaş, kendiliğinden salınım */
      let t0 = performance.now();
      const sal = (t) => {
        const s = (t - t0) / 1000;
        if (scrollY < innerHeight) {
          logo.style.setProperty("--ry", (Math.sin(s * 0.6) * 9).toFixed(2) + "deg");
          logo.style.setProperty("--rx", (Math.cos(s * 0.45) * 5).toFixed(2) + "deg");
          logo.style.setProperty("--sx", (50 + Math.sin(s * 0.6) * 60).toFixed(1) + "%");
        }
        requestAnimationFrame(sal);
      };
      setTimeout(() => requestAnimationFrame(sal), 2600);
    }
  }

  /* Şerit kaydırma hızına göre hızlanır */
  const serit = $("#serit");
  if (serit && !azHareket && serit.getAnimations) {
    let anim = serit.getAnimations()[0], hiz = 1, sy = scrollY;
    const dongu = () => {
      const fark = Math.abs(scrollY - sy); sy = scrollY;
      hiz += (1 + Math.min(fark / 6, 8) - hiz) * 0.08;
      if (!anim) anim = serit.getAnimations()[0];
      if (anim) anim.playbackRate = hiz;
      requestAnimationFrame(dongu);
    };
    requestAnimationFrame(dongu);
  }

  /* Mobil menü */
  const menuDugme = $("#menuDugme"), mobilMenu = $("#mobilMenu");
  function menu(ac) {
    menuAcik = ac;
    menuDugme.setAttribute("aria-expanded", String(ac));
    mobilMenu.hidden = !ac;
    document.documentElement.classList.toggle("menu-acik", ac);
    if (ac) { ust.classList.remove("gizli"); ust.classList.add("dolu"); } else kaydir();
  }
  menuDugme.addEventListener("click", () => menu(!menuAcik));
  $$("nav a", mobilMenu).forEach((a) => a.addEventListener("click", () => menu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menuAcik) menu(false); });

  /* Katalog: aç/kapa */
  $$(".satir-bas").forEach((b) => b.addEventListener("click", () => {
    const li = b.closest(".satir"), acik = !li.classList.contains("acik");
    li.classList.toggle("acik", acik);
    b.setAttribute("aria-expanded", String(acik));
  }));

  /* Katalog: masaüstünde imleci izleyen kapak */
  const takip = $("#takip"), takipImg = $("img", takip);
  if (fareVar && !azHareket) {
    let hx = 0, hy = 0, x = 0, y = 0, aktif = false, son = 0;
    const liste = $("#liste");
    liste.addEventListener("pointermove", (e) => {
      hx = e.clientX; hy = e.clientY;
      const satir = e.target.closest(".satir");
      const basta = e.target.closest(".satir-bas");
      if (satir && basta && !satir.classList.contains("acik")) {
        const src = `/img/kapak-${satir.dataset.slug}-400.webp`;
        if (!takipImg.src.endsWith(src)) takipImg.src = src;
        if (!aktif) { x = hx; y = hy; }
        aktif = true; takip.classList.add("gorunur");
      } else { aktif = false; takip.classList.remove("gorunur"); }
    });
    liste.addEventListener("pointerleave", () => { aktif = false; takip.classList.remove("gorunur"); });
    const izle = () => {
      const ox = x;
      x += (hx - x) * 0.16; y += (hy - y) * 0.16;
      const egim = Math.max(-12, Math.min(12, (x - ox) * 0.6));
      if (aktif || takip.classList.contains("gorunur") || son !== x) {
        takip.style.transform = `translate3d(${x + 40}px, ${y - 140}px, 0) rotate(${egim}deg)`;
      }
      son = x;
      requestAnimationFrame(izle);
    };
    requestAnimationFrame(izle);
  }

  /* Önizleme oynatıcısı (Apple Music'in 30 sn önizlemesi) */
  const ses = new Audio(); ses.preload = "none";
  const oy = $("#oynatici"), oyAd = $("#oyAd"), oyKapak = $("#oyKapak"), oyCubuk = $("#oyCubuk"), oyDugme = $("#oyDugme");
  let caliyor = null;
  function oynat(slug) {
    const s = sarki[slug];
    if (!s || !s.onizleme) return;
    if (caliyor === slug) { ses.paused ? ses.play() : ses.pause(); return; }
    caliyor = slug;
    ses.src = s.onizleme; ses.currentTime = 0;
    ses.play().catch(() => {});
    oyAd.textContent = `${s.ad} — ${s.sanatci}`;
    oyKapak.src = `/img/kapak-${slug}-400.webp`;
    oy.hidden = false;
    $$(".detay-kapak").forEach((d) => d.classList.toggle("caliyor", d.dataset.oynat === slug));
  }
  function kapat() {
    ses.pause(); caliyor = null; oy.hidden = true;
    $$(".detay-kapak").forEach((d) => d.classList.remove("caliyor"));
  }
  ses.addEventListener("timeupdate", () => { oyCubuk.style.transform = `scaleX(${ses.duration ? ses.currentTime / ses.duration : 0})`; });
  ses.addEventListener("play", () => { oy.classList.remove("durdu"); oyDugme.setAttribute("aria-label", "Duraklat"); });
  ses.addEventListener("pause", () => { oy.classList.add("durdu"); oyDugme.setAttribute("aria-label", "Çal"); });
  ses.addEventListener("ended", kapat);
  oyDugme.addEventListener("click", () => (ses.paused ? ses.play() : ses.pause()));
  $("#oyKapat").addEventListener("click", kapat);
  $$("[data-oynat]").forEach((b) => b.addEventListener("click", () => oynat(b.dataset.oynat)));

  /* Klip penceresi: YouTube yalnız tıklanınca yüklenir (nocookie) */
  const video = $("#video"), cerceve = $("#videoCerceve");
  function videoAc(id, baslik) {
    if (!ses.paused) ses.pause();
    cerceve.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${baslik.replace(/"/g, "&quot;")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    if (video.showModal) video.showModal(); else window.open("https://www.youtube.com/watch?v=" + id, "_blank", "noopener");
  }
  video.addEventListener("close", () => { cerceve.innerHTML = ""; });
  video.addEventListener("click", (e) => { if (e.target === video) video.close(); });
  $("#videoKapat").addEventListener("click", () => video.close());

  /* Klip rayı: sürükle, oklar, ilerleme çubuğu */
  const ray = $("#klipRay"), cubuk = $("#klipCubuk");
  let surukluyor = false, basX = 0, basKay = 0, oynadi = 0;
  ray.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    surukluyor = true; oynadi = 0; basX = e.clientX; basKay = ray.scrollLeft;
  });
  addEventListener("pointermove", (e) => {
    if (!surukluyor) return;
    const d = e.clientX - basX; oynadi = Math.max(oynadi, Math.abs(d));
    if (oynadi > 6) ray.classList.add("surukle");
    ray.scrollLeft = basKay - d;
  });
  addEventListener("pointerup", () => {
    if (!surukluyor) return;
    surukluyor = false;
    setTimeout(() => ray.classList.remove("surukle"), 0);
  });
  const rayAdim = () => (ray.querySelector(".klip")?.offsetWidth || 400) + 24;
  $("#klipGeri").addEventListener("click", () => ray.scrollBy({ left: -rayAdim(), behavior: "smooth" }));
  $("#klipIleri").addEventListener("click", () => ray.scrollBy({ left: rayAdim(), behavior: "smooth" }));
  const rayCubuk = () => {
    const max = ray.scrollWidth - ray.clientWidth;
    const oran = ray.clientWidth / ray.scrollWidth;
    cubuk.style.width = (oran * 100).toFixed(1) + "%";
    cubuk.style.transform = `translateX(${max > 0 ? (ray.scrollLeft / max) * ((1 - oran) / oran) * 100 : 0}%)`;
  };
  cubuk.style.transformOrigin = "left";
  ray.addEventListener("scroll", rayCubuk, { passive: true });
  addEventListener("resize", rayCubuk);
  rayCubuk();

  $$("[data-video]").forEach((b) => b.addEventListener("click", () => {
    if (b.closest(".klip-ray")?.classList.contains("surukle")) return;
    videoAc(b.dataset.video, b.dataset.baslik || "Klip");
  }));

  /* Konser geri sayımı */
  const gs = $("#geriSayim");
  if (gs) {
    const hedef = new Date(gs.dataset.hedef).getTime();
    const yaz = (sel, v) => { const el = $(sel, gs); const s = String(v).padStart(2, "0"); if (el.textContent !== s) el.textContent = s; };
    const tik = () => {
      let f = Math.max(0, hedef - Date.now()) / 1000;
      if (f <= 0) { gs.closest(".konser").hidden = true; return; }
      yaz("[data-g]", Math.floor(f / 86400)); f %= 86400;
      yaz("[data-s]", Math.floor(f / 3600)); f %= 3600;
      yaz("[data-d]", Math.floor(f / 60));
      yaz("[data-sn]", Math.floor(f % 60));
    };
    tik(); setInterval(tik, 1000);
  }
})();
