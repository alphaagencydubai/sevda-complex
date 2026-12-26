import { launch, watchScroll, useDock } from "./motion";
import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Home,
  CalendarDays,
  UserRound,
  MessagesSquare,
  Menu,
  X,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Phone,
  Globe,
  Heart,
  Plus,
  Check,
  Clock,
  Settings,
  LayoutDashboard,
  Users,
  Wallet,
  Layers,
  Pencil,
  Download,
  Search,
  SlidersHorizontal,
  Coffee,
  Car,
  ShoppingBag,
  ChevronDown,
  Star,
  Share,
  Send,
  CalendarCheck,
  Flower2,
} from "lucide-react";
const key = "sevda-demo-v1",
  uid = () => crypto.randomUUID(),
  pad = (n) => String(n).padStart(2, "0"),
  time = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
const dateFormats = new Map();
function localDate(l, d, o) {
  const key = l + JSON.stringify(o);
  if (!dateFormats.has(key))
    dateFormats.set(
      key,
      new Intl.DateTimeFormat(l, { ...o, timeZone: "Asia/Tehran" }),
    );
  return dateFormats.get(key).format(new Date(d + "T12:00:00Z"));
}
function day(i = 0) {
  let d = new Date(Date.now() + 12600000 + i * 86400000);
  return d.toISOString().slice(0, 10);
}
const areas = [
  ["Beauty salon", "سالن زیبایی"],
  ["Fitness club", "باشگاه بانوان"],
  ["Massage", "ماساژ"],
  ["Gallery", "گالری"],
  ["Cosmetics", "محصولات آرایشی"],
  ["Café", "کافه"],
  ["Car wash", "کارواش"],
];
const seed = () => {
  let services = [
    ["Hair styling", "براشینگ و استایل مو", 0, 60, 450],
    ["Manicure", "مانیکور", 0, 45, 380],
    ["Bridal makeup trial", "تست میکاپ عروس", 0, 90, 1500],
    ["Personal training", "تمرین خصوصی", 1, 60, 550],
    ["Relaxation massage", "ماساژ ریلکسی", 2, 60, 880],
    ["Jewellery styling", "انتخاب زیورآلات", 3, 30, 0],
    ["Beauty product selection", "انتخاب محصولات آرایشی", 4, 30, 0],
    ["Table for two", "میز دو نفره", 5, 60, 0],
    ["Exterior wash", "شست‌وشوی بدنه", 6, 30, 250],
  ].map(([en, fa, area, dur, p], i) => ({
    id: String(i),
    en,
    fa,
    area,
    dur,
    price: p * 1000,
    on: true,
  }));
  let clients = ["", "نیکا", "سارا", "مریم", "رها", "آوا"].map((name, i) => ({
    id: String(i),
    name,
    en: ["", "Nika", "Sara", "Maryam", "Raha", "Ava"][i],
    points: i * 45,
    vip: i === 2,
    phone: "",
    note: "",
    pref: "",
  }));
  let team = areas.map(([en, fa], i) => ({
    id: String(i),
    area: i,
    en: en + " team",
    fa: "تیم " + fa,
    on: true,
  }));
  let bookings = Array.from({ length: 22 }, (_, i) => {
    let s = services[[0, 3, 4, 1, 2][i % 5]],
      past = i < 14;
    return {
      id: uid(),
      client: String(1 + (i % 5)),
      s,
      staff: String(s.area),
      date: day(past ? -7 + Math.floor(i / 2) : Math.floor((i - 14) / 3)),
      start: 660 + (i % 3) * 120,
      status: past ? 2 : i % 2,
      paid: past && i !== 13,
    };
  });
  return {
    services,
    clients,
    team,
    bookings,
    favs: [],
    requests: [
      {
        id: uid(),
        area: 0,
        client: "2",
        date: day(),
        msg: "برای تست میکاپ عروس چه چیزی همراه داشته باشم؟",
        en: "What should I bring to my bridal trial?",
        reply: "",
        status: 0,
      },
    ],
    open: 10,
    close: 20,
    blocked: [],
    accept: true,
    fa: "",
    en: "",
  };
};
const routes = ["home", "services", "profile", "consult", "ceo"],
  icons = [Home, CalendarDays, UserRound, MessagesSquare, LayoutDashboard],
  sections = [
    LayoutDashboard,
    CalendarDays,
    Users,
    MessagesSquare,
    Layers,
    UserRound,
    Wallet,
    Settings,
  ];
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
function App() {
  let [db, D] = state(() => read(key) || seed()),
    [en, E] = state(() => read(key + "lang") || false),
    [page, P] = state(() =>
      Math.max(0, routes.indexOf(location.hash.slice(1))),
    ),
    [nav, N] = state(true),
    [modal, M] = state(null),
    [area, A] = state(-1),
    [tab, T] = state(0),
    [search, Q] = state(""),
    [status, F] = state(-1),
    [dateFilter, DF] = state(""),
    [toast, Z] = state(""),
    [draft, B] = state({}),
    [volatile, V] = state(false);
  let t = (a, b) => (en ? a : b),
    l = en ? "en" : "fa",
    n = (x) => Number(x).toLocaleString(l),
    digits = (x) => (en ? x : String(x).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d])),
    fmt = (d, o = { weekday: "short", day: "numeric", month: "short" }) =>
      localDate(l, d, o),
    money = (x) => n(x) + t(" toman", " تومان"),
    label = (x) => x?.[l],
    ar = (i) => t(...areas[i]),
    client = (id) => db.clients.find((c) => c.id === id),
    name = (c) => (en && c.en) || c.name || t("Guest member", "عضو مهمان"),
    me = client("0"),
    staff = (id) => db.team.find((x) => x.id === id),
    Arrow = en ? ArrowRight : ArrowLeft;
  let titles = [
      t("Home", "خانه"),
      t("Services", "خدمات"),
      t("Profile", "پروفایل"),
      t("Consulting", "مشاوره"),
      t("CEO panel", "پنل مدیریت"),
    ],
    tabs = [
      t("Overview", "نمای کلی"),
      t("Reservations", "رزروها"),
      t("Clients", "مشتریان"),
      titles[3],
      titles[1],
      t("Team", "تیم"),
      t("Finances", "مالی"),
      t("Settings", "تنظیمات"),
    ];
  let bs = [
      t("Pending", "در انتظار"),
      t("Confirmed", "تأیید شده"),
      t("Completed", "انجام شده"),
      t("Cancelled", "لغو شده"),
      t("No show", "عدم حضور"),
    ],
    rs = [
      t("New", "جدید"),
      t("In progress", "در حال بررسی"),
      t("Resolved", "پاسخ داده شده"),
    ];
  let save = t("Save changes", "ذخیره تغییرات"),
    all = t("All", "همه"),
    book = t("Book a visit", "رزرو نوبت"),
    close = t("Close", "بستن"),
    demo = t(
      "Demo · Sample prices and times. Changes stay in this browser. Use fictional details.",
      "نسخه نمایشی · قیمت‌ها و نوبت‌ها نمونه‌اند. تغییرات فقط در همین مرورگر می‌مانند. از اطلاعات فرضی استفاده کنید.",
    );
  let title = (x, y) => (
      <div className="between">
        <h2>{x}</h2>
        {y}
      </div>
    ),
    empty = (
      <p className="empty">{t("Nothing here yet", "موردی برای نمایش نیست")}</p>
    ),
    list = (arr, fn) => (arr.length ? arr.map(fn) : empty);
  let btn = (x, f, I, cls = "") => (
      <button type="button" className={cls} onClick={f}>
        {I && <I />}
        {x}
      </button>
    ),
    icon = (I, x, f, c = "") => (
      <button
        type="button"
        className={"icon " + c}
        aria-label={x}
        aria-pressed={I === Heart ? c === "liked" : undefined}
        onClick={f}
      >
        <I />
      </button>
    );
  function update(p) {
    D({ ...db, ...p });
  }
  function put(k, x) {
    update({
      [k]: db[k].some((a) => a.id === x.id)
        ? db[k].map((a) => (a.id === x.id ? x : a))
        : [x, ...db[k]],
    });
  }
  function done(msg = t("Saved", "ذخیره شد")) {
    if (modal) dismiss();
    Z(msg);
  }
  function reset() {
    M(null);
    Q("");
    F(-1);
    DF("");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function go(i, a = -1) {
    if (page === i && area === a && !modal) {
      window.scrollTo({ top: 0 });
      N(true);
      return;
    }
    reset();
    P(i);
    A(a);
    N(true);
    if (location.hash !== "#" + routes[i])
      history.pushState(null, "", "#" + routes[i]);
  }
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const obs = new IntersectionObserver(
      (entries) => {
        for (let e of entries)
          if (e.isIntersecting) {
            e.target.animate(
              [
                { opacity: 0.75, translate: "0 10px" },
                { opacity: 1, translate: "0 0" },
              ],
              { duration: 480, easing: "cubic-bezier(.2,.78,.16,1)" },
            );
            obs.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px 24px" },
    );
    document
      .querySelectorAll("main .tile, main .box, main .extras")
      .forEach((x) => {
        if (x.getBoundingClientRect().top >= innerHeight) obs.observe(x);
      });
    return () => obs.disconnect();
  }, [page, tab]);
  function section(i) {
    reset();
    T(i);
  }
  useEffect(() => {
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.documentElement.lang = l;
    try {
      localStorage.setItem(key + "lang", JSON.stringify(en));
    } catch {}
  }, [en]);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(db));
    } catch {
      V(true);
    }
  }, [db]);
  useEffect(() => {
    let timer = setTimeout(() => Z(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    watchScroll(N);
    onhashchange = () => {
      reset();
      P(Math.max(0, routes.indexOf(location.hash.slice(1))));
      A(-1);
      N(true);
    };
    onstorage = (e) => {
      if (e.key === key && e.newValue) {
        M(null);
        D(JSON.parse(e.newValue));
      }
    };
    launch();
  }, []);
  useDock(nav, page !== 4);
  React.useLayoutEffect(() => {
    let d = document.querySelector("dialog");
    if (modal) {
      if (!d.open) d.showModal();
      d.scrollTop = 0;
      document.body.style.overflow = "hidden";
    } else {
      d.close();
      document.body.style.overflow = "";
    }
  }, [modal]);
  React.useLayoutEffect(() => {
    if (modal?.kind !== "book") return;
    const rail = document.querySelector(".dates");
    const sel = rail?.querySelector("[aria-pressed=true]");
    if (!sel) return;
    const offset =
      sel.getBoundingClientRect().left -
      rail.getBoundingClientRect().left +
      (sel.offsetWidth - rail.clientWidth) / 2;
    rail.scrollBy({ left: offset, behavior: "instant" });
  }, [draft.staff, draft.s, modal?.kind]);
  function drag(e) {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest("button") ||
      !matchMedia("(max-width:680px)").matches
    )
      return;
    const handle = e.currentTarget,
      d = handle.closest("dialog"),
      start = e.clientY,
      began = performance.now();
    handle.setPointerCapture(e.pointerId);
    let dy = 0;
    handle.onpointercancel = () => {
      dy = 0;
    };
    handle.onpointermove = (ev) => {
      dy = Math.max(0, ev.clientY - start);
      d.style.translate = "0 " + dy + "px";
    };
    handle.onlostpointercapture = (ev) => {
      handle.onlostpointercapture = handle.onpointermove = null;
      const close =
        dy > 105 || (dy > 36 && dy / (performance.now() - began) > 0.55);
      d.style.translate = "";
      if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
        d.animate(
          [
            { translate: "0 " + dy + "px" },
            { translate: "0 " + (close ? dy + 85 : 0) + "px" },
          ],
          { duration: close ? 200 : 290, easing: "cubic-bezier(.18,.78,.2,1)" },
        );
      }
      if (close) dismiss();
    };
  }
  function dismiss() {
    const d = document.querySelector("dialog");
    if (d.classList.contains("leaving")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return M(null);
    d.classList.add("leaving");
    setTimeout(() => {
      M((current) => (current === modal ? null : current));
      d.classList.remove("leaving");
    }, 200);
  }
  function sheet(kind, x = {}) {
    M({ kind, x });
  }
  let active = db.services.filter((s) => s.on),
    dates = Array.from({ length: 14 }, (_, i) => day(i)),
    ordered = [...db.bookings].sort(
      (a, b) => a.date.localeCompare(b.date) || a.start - b.start,
    );
  function slots(s, id, d, b) {
    if (
      !s ||
      !id ||
      !dates.includes(d) ||
      db.blocked.includes(d) ||
      !staff(id)?.on
    )
      return [];
    const today = day(),
      now = Date.now();
    const conflicts = db.bookings.filter(
      (x) =>
        x.id !== b.id &&
        x.date === d &&
        x.status < 3 &&
        (x.staff === id || x.client === b.client),
    );
    let result = [];
    for (let m = db.open * 60; m + s.dur <= db.close * 60; m += 30) {
      if (today === d && new Date(d + "T" + time(m) + ":00+03:30") <= now)
        continue;
      if (!conflicts.some((x) => m < x.start + x.s.dur && x.start < m + s.dur))
        result.push(m);
    }
    return result;
  }
  function choose(b, s, id) {
    id = id || db.team.find((a) => a.on && a.area === s?.area)?.id;
    B({
      ...b,
      s,
      staff: id,
      date:
        (b.date && slots(s, id, b.date, b).length
          ? b.date
          : dates.find((d) => slots(s, id, d, b).length)) || day(),
      start: null,
    });
  }
  function booking(s, b) {
    choose(b || { client: "0" }, s, b && staff(b.staff)?.on ? b.staff : null);
    sheet("book");
  }
  let detail = (s) =>
    n(s.dur) +
    t(" min", " دقیقه") +
    " · " +
    (s.price ? money(s.price) : t("No booking fee", "بدون هزینه رزرو"));
  let thumb = (i, id) => (
    <img
      className="thumb"
      src={(id === "0" ? "hair" : id === "2" ? "bridal" : i) + ".webp?v=3"}
      alt=""
      width="54"
      height="54"
    />
  );
  let address = t(
    "Opal Park Mall, Abyari St, Golshahr Square, El Goli, Tabriz",
    "تبریز، ائل‌گلی، فلکه گلشهر، خیابان آبیاری، مجتمع تجاری اوپال پارک",
  );
  let contact = (
    <div className="box">
      <h2>{t("Visit SEVDA", "به سودا سر بزنید")}</h2>
      <p>{address}</p>
      <div className="wrap">
        <a
          className="pill"
          target="_blank"
          rel="noreferrer"
          href={
            "https://maps.google.com/?q=" +
            encodeURIComponent("تبریز مجتمع تجاری اوپال پارک")
          }
        >
          <MapPin />
          {t("Map", "نقشه")}
        </a>
        {["90009597", "09360320874"].map((x) => (
          <a className="pill" key={x} href={"tel:" + x}>
            <Phone />
            {digits(x)}
          </a>
        ))}
      </div>
      <details>
        <summary>
          {t("Official Instagram pages", "صفحه‌های رسمی اینستاگرام")}
        </summary>
        {[
          "sevdacomplex",
          "sevdabeauty.complex",
          "sevdagym.complex",
          "sevdagallery.complex",
          "sevdacosmetics.complex",
        ].map((x) => (
          <a
            className="row"
            key={x}
            dir="ltr"
            target="_blank"
            rel="noreferrer"
            href={"https://instagram.com/" + x}
          >
            @{x}
            <ArrowUpRight />
          </a>
        ))}
      </details>
    </div>
  );
  let serviceRow = (s) => (
    <div className="row service" key={s.id}>
      <button className="service-open" onClick={() => booking(s)}>
        {thumb(s.area, s.id)}
        <div className="grow">
          <strong>{label(s)}</strong>
          <small>{detail(s)}</small>
        </div>
      </button>
      {icon(
        Heart,
        t("Favorite", "علاقه‌مندی"),
        () =>
          update({
            favs: db.favs.includes(s.id)
              ? db.favs.filter((i) => i !== s.id)
              : [...db.favs, s.id],
          }),
        db.favs.includes(s.id) ? "liked" : "",
      )}
      {btn(t("Book", "رزرو"), () => booking(s), null, "dark")}
    </div>
  );
  let badge = (a, i) => <span className={"badge b" + i}>{a[i]}</span>;
  let bookingRow = (b) => (
    <button className="row" key={b.id} onClick={() => sheet("visit", b)}>
      {thumb(b.s.area, b.s.id)}
      <div className="grow">
        <strong>{label(b.s)}</strong>
        <small>
          {page === 4 && name(client(b.client)) + " · "}
          {fmt(b.date)} · {digits(time(b.start))}
        </small>
      </div>
      {badge(bs, b.status)}
    </button>
  );
  let requestRow = (r) => (
    <button className="row" key={r.id} onClick={() => sheet("request", r)}>
      <div className="grow">
        <strong>
          {ar(r.area)} · {page === 4 ? name(client(r.client)) : fmt(r.date)}
        </strong>
        <small className="truncate">{r.reply || (en && r.en) || r.msg}</small>
      </div>
      {badge(rs, r.status)}
    </button>
  );
  let searchBox = (
      <label className="search">
        <Search />
        <input
          type="search"
          placeholder={t("Search", "جستجو")}
          value={search}
          onChange={(e) => Q(e.target.value)}
        />
      </label>
    ),
    normalize = (x) =>
      x
        .toLowerCase()
        .replace(/ي/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/[\s\u200c]+/g, ""),
    match = (x) => normalize(x).includes(normalize(search));
  let submit = (f) => (e) => {
      e.preventDefault();
      f(Object.fromEntries(new FormData(e.currentTarget)));
    },
    field = (a, k, v = "", props = {}) => (
      <label>
        {a}
        <input name={k} defaultValue={v} maxLength={100} {...props} />
      </label>
    ),
    options = (arr) =>
      arr.map((x, i) => (
        <option key={i} value={i}>
          {x}
        </option>
      )),
    areaSelect = (i) => (
      <label>
        {t("Department", "بخش")}
        <select name="area" defaultValue={i}>
          {options(areas.map((_, j) => ar(j)))}
        </select>
      </label>
    ),
    ok = (x = save) => <button className="dark full">{x}</button>,
    notice = <small className="notice">{demo}</small>;
  function home() {
    return (
      <>
        {label(db) && <p className="banner">{label(db)}</p>}
        <section className="hero">
          <div className="portrait" />
          <div className="copy">
            <span>
              <MapPin />
              {t("El Goli, Tabriz", "تبریز، ائل‌گلی")}
            </span>
            <h1>
              {en ? (
                <>
                  A day for <i>you.</i>
                </>
              ) : (
                <>یک روز برای خودت</>
              )}
            </h1>
            <p>
              {t(
                "Beauty, movement and a little time to unwind.",
                "زیبایی، ورزش و آرامش در مجموعه بانوان سودا",
              )}
            </p>
            <button className="dark" onClick={() => go(1)}>
              {book}
              <Arrow />
            </button>
          </div>
        </section>
        {title(
          t("Explore SEVDA", "بخش‌های سودا"),
          btn(t("All services", "همه خدمات"), () => go(1), Arrow, "plain"),
        )}
        <div className="tiles">
          {areas.slice(0, 4).map((_, i) => (
            <button className="tile" key={i} onClick={() => go(1, i)}>
              <img src={i + ".webp?v=3"} alt="" />
              <span>
                {ar(i)}
                <ArrowUpRight />
              </span>
            </button>
          ))}
        </div>
        <div className="extras">
          {[4, 5, 6].map((i) => (
            <button key={i} onClick={() => go(1, i)}>
              {React.createElement([ShoppingBag, Coffee, Car][i - 4])}
              {ar(i)}
            </button>
          ))}
        </div>
        <div className="box consultPromo">
          <MessagesSquare />
          <h2>
            {t("Need help choosing?", "برای انتخاب خدمات راهنمایی می‌خواهید؟")}
          </h2>
          {btn(titles[3], () => go(3), Arrow, "dark")}
        </div>
        {contact}
      </>
    );
  }
  function services() {
    let results = active.filter(
      (s) =>
        (area < 0 || s.area === area) &&
        match([s.fa, s.en, ...areas[s.area]].join(" ")),
    );
    return (
      <>
        <h1>{t("Services & reservations", "خدمات و رزرو")}</h1>
        {notice}
        {searchBox}
        <div className="wrap filters">
          {[all, ...areas.map((_, i) => ar(i))].map((x, i) => (
            <button
              key={x}
              aria-pressed={area === i - 1}
              className={area === i - 1 ? "dark" : ""}
              onClick={() => A(i - 1)}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="box results" key={area}>
          {results.length ? (
            results.map(serviceRow)
          ) : (
            <div className="empty">
              <p>{t("No matching services", "خدمتی با این مشخصات پیدا نشد")}</p>
              {btn(
                t("Clear filters", "پاک کردن فیلترها"),
                () => {
                  A(-1);
                  Q("");
                },
                X,
              )}
            </div>
          )}
        </div>
      </>
    );
  }
  function profile() {
    let mine = ordered.filter((b) => b.client === "0"),
      up = (b) => b.status < 2 && b.date >= day();
    return (
      <>
        <h1>{titles[2]}</h1>
        {notice}
        <div className="member box">
          <div className="row">
            <img width="48" src="mark.svg" alt="" />
            <div className="grow">
              <h2>{name(me)}</h2>
              <small>
                {t("SEVDA Club", "باشگاه مشتریان سودا")} ·{" "}
                {me.vip ? "VIP" : t("Member", "عضو")}
              </small>
            </div>
            {icon(Pencil, t("Edit", "ویرایش"), () => sheet("client", me))}
          </div>
          <h2>
            {n(me.points)} {t("points", "امتیاز")}
          </h2>
          <small>
            {t(
              "10 points per completed visit",
              "۱۰ امتیاز برای هر مراجعه تکمیل‌شده",
            )}
          </small>
        </div>
        {title(
          t("Upcoming visits", "نوبت‌های پیش رو"),
          btn(book, () => go(1), Plus),
        )}
        <div className="box">{list(mine.filter(up), bookingRow)}</div>
        {title(t("Visit history", "سوابق مراجعه"))}
        <div className="box">
          {list(mine.filter((b) => !up(b)).reverse(), bookingRow)}
        </div>
        {title(t("Favorites", "علاقه‌مندی‌ها"))}
        <div className="box">
          {list(
            active.filter((s) => db.favs.includes(s.id)),
            serviceRow,
          )}
        </div>
        {btn(tabs[3], () => go(3), MessagesSquare)}
      </>
    );
  }
  function consult() {
    return (
      <>
        <h1>{titles[3]}</h1>
        {notice}
        <form
          className="box"
          onSubmit={submit((f) => {
            if (!f.msg.trim()) return;
            put("requests", {
              ...f,
              id: uid(),
              client: "0",
              date: day(),
              area: +f.area,
              status: 0,
              reply: "",
            });
            document.querySelector("form").reset();
            done(t("Added to demo inbox", "به صندوق نمایشی اضافه شد"));
          })}
        >
          {areaSelect(0)}
          <label>
            {t("What would you like to know?", "چه چیزی می‌خواهید بدانید؟")}
            <textarea name="msg" required maxLength={800} />
          </label>
          {ok(t("Save demo request", "ثبت درخواست نمایشی"))}
        </form>
        {title(t("My requests", "درخواست‌های من"))}
        <div className="box">
          {list(
            db.requests.filter((r) => r.client === "0"),
            requestRow,
          )}
        </div>
        {contact}
      </>
    );
  }
  let paid = t("Paid", "پرداخت شده"),
    unpaid = t("Unpaid", "پرداخت نشده"),
    add = t("Add", "افزودن"),
    price = t("Price (toman)", "قیمت (تومان)"),
    amount = (arr) => arr.reduce((a, b) => a + b.s.price, 0);
  function csv(rows) {
    let data = rows
        .map((row) =>
          row
            .map(
              (v) =>
                '"' +
                String(v)
                  .replace(/^\s*[=+@-]/, "'$&")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\r\n"),
      a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(["\ufeff", data], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "SEVDA-" + day() + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function admin() {
    let today = ordered.filter((b) => b.date === day() && b.status < 3),
      pending = ordered.filter((b) => b.status === 0),
      billing = ordered.filter((b) => b.status < 3 && b.s.price > 0),
      received = billing.filter((b) => b.paid),
      due = billing.filter((b) => !b.paid && b.status === 2),
      inbox = db.requests.filter((r) => r.status !== 2);
    let chart = Array.from({ length: 7 }, (_, i) => ({
        date: day(i - 6),
        total: amount(received.filter((b) => b.date === day(i - 6))),
      })),
      max = Math.max(1, ...chart.map((x) => x.total));
    let stats = (arr) => (
      <div className="stats">
        {arr.map(([a, b, f], i) => (
          <button key={a} className={"tone" + i} onClick={f} disabled={!f}>
            <small>{a}</small>
            <strong>{b}</strong>
          </button>
        ))}
      </div>
    );
    let filter = (arr) => (
      <select
        aria-label={t("Status", "وضعیت")}
        value={status}
        onChange={(e) => F(+e.target.value)}
      >
        <option value={-1}>{all}</option>
        {options(arr)}
      </select>
    );
    let finance = tab === 6,
      rows = (finance ? billing : ordered).filter(
        (b) =>
          (!dateFilter || b.date === dateFilter) &&
          (status < 0 || (finance ? Number(b.paid) : b.status) === status) &&
          match(
            name(client(b.client)) + label(b.s) + label(staff(b.staff)) + b.id,
          ),
      );
    let exportBtn = btn(
      "CSV",
      () =>
        csv([
          [
            tabs[2],
            tabs[4],
            tabs[5],
            t("Date", "تاریخ"),
            t("Time", "ساعت"),
            price,
            t("Status", "وضعیت"),
            tabs[6],
          ],
          ...rows.map((b) => [
            name(client(b.client)),
            label(b.s),
            label(staff(b.staff)),
            b.date,
            time(b.start),
            b.s.price,
            bs[b.status],
            b.paid ? paid : unpaid,
          ]),
        ]),
      Download,
    );
    let catalog = tab === 4 ? "services" : "team",
      toggle = (v, f) => (
        <button
          type="button"
          className={"switch " + (v ? "on" : "")}
          aria-pressed={v}
          aria-label={t("Active", "فعال")}
          onClick={f}
        >
          <span />
        </button>
      );
    return (
      <>
        <div className="between">
          <h1>{titles[4]}</h1>
          <span>{fmt(day())}</span>
        </div>
        {notice}
        <div className="admin">
          <aside>
            {tabs.map((x, i) => (
              <button
                key={i}
                className={tab === i ? "dark" : ""}
                onClick={() => section(i)}
              >
                {React.createElement(sections[i])}
                {x}
              </button>
            ))}
          </aside>
          <section key={tab}>
            {title(
              tabs[tab],
              tab === 1
                ? btn(book, () => booking(active[0]), Plus)
                : [2, 4, 5].includes(tab)
                  ? btn(add, () => sheet(tab === 2 ? "client" : catalog), Plus)
                  : null,
            )}
            {tab === 0 && (
              <>
                {stats([
                  [
                    t("Today’s visits", "نوبت‌های امروز"),
                    n(today.length),
                    () => {
                      section(1);
                      DF(day());
                    },
                  ],
                  [
                    bs[0],
                    n(pending.length),
                    () => {
                      section(1);
                      F(0);
                    },
                  ],
                  [
                    t("Open requests", "درخواست‌های باز"),
                    n(inbox.length),
                    () => section(3),
                  ],
                  [tabs[2], n(db.clients.length), () => section(2)],
                ])}
                <div className="box">
                  <small>
                    {t(
                      "Paid visits · last 7 days",
                      "نوبت‌های پرداخت‌شده · ۷ روز اخیر",
                    )}
                  </small>
                  <h2>{money(chart.reduce((a, b) => a + b.total, 0))}</h2>
                  <div className="chart">
                    {chart.map((x) => (
                      <button
                        key={x.date}
                        aria-label={fmt(x.date) + " " + money(x.total)}
                        onClick={() => {
                          section(6);
                          DF(x.date);
                          F(1);
                        }}
                      >
                        <i
                          style={{ height: Math.max(3, (100 * x.total) / max) }}
                        />
                        <small>{fmt(x.date, { day: "numeric" })}</small>
                      </button>
                    ))}
                  </div>
                </div>
                {title(t("Today’s schedule", "برنامه امروز"))}
                <div className="box">{list(today, bookingRow)}</div>
              </>
            )}
            {(finance || tab === 1) && (
              <>
                {finance &&
                  stats([
                    [
                      t("Collected · all visits", "دریافتی کل"),
                      money(amount(received)),
                    ],
                    [
                      t("Due · completed visits", "مانده خدمات انجام‌شده"),
                      money(amount(due)),
                    ],
                  ])}
                {searchBox}
                <div className="wrap">
                  {filter(finance ? [unpaid, paid] : bs)}
                  <input
                    aria-label={t("Date", "تاریخ")}
                    type="date"
                    value={dateFilter}
                    onChange={(e) => DF(e.target.value)}
                  />
                  {dateFilter && icon(X, close, () => DF(""))}
                  {exportBtn}
                </div>
                <div className="box">
                  {finance && (
                    <p>
                      {t("Filtered total", "جمع فیلترشده")} ·{" "}
                      {money(amount(rows))}
                    </p>
                  )}
                  {list(
                    finance
                      ? rows.slice().reverse()
                      : [
                          ...rows.filter((b) => b.date >= day()),
                          ...rows.filter((b) => b.date < day()).reverse(),
                        ],
                    (b) =>
                      finance ? (
                        <button
                          className="row"
                          key={b.id}
                          onClick={() => sheet("visit", b)}
                        >
                          <div className="grow">
                            {name(client(b.client))} · {label(b.s)}
                            <small>
                              {fmt(b.date)} · {money(b.s.price)}
                            </small>
                          </div>
                          {badge([unpaid, paid], +b.paid)}
                        </button>
                      ) : (
                        bookingRow(b)
                      ),
                  )}
                </div>
              </>
            )}
            {tab === 2 && (
              <>
                {searchBox}
                <div className="box">
                  {list(
                    db.clients.filter((c) => match(name(c) + c.phone)),
                    (c) => (
                      <button
                        className="row"
                        key={c.id}
                        onClick={() => sheet("client", c)}
                      >
                        <span className="thumb">{name(c)[0]}</span>
                        <div className="grow">
                          {name(c)} {c.vip && "· VIP"}
                          <small>
                            {n(c.points)} {t("points", "امتیاز")}
                          </small>
                        </div>
                        <Pencil />
                      </button>
                    ),
                  )}
                </div>
              </>
            )}
            {tab === 3 && (
              <>
                {searchBox}
                {filter(rs)}
                <div className="box">
                  {list(
                    db.requests.filter(
                      (r) =>
                        (status < 0 || status === r.status) &&
                        match(
                          name(client(r.client)) +
                            ar(r.area) +
                            r.msg +
                            r.en +
                            r.reply,
                        ),
                    ),
                    requestRow,
                  )}
                </div>
              </>
            )}
            {[4, 5].includes(tab) && (
              <>
                {searchBox}
                <div className="box">
                  {list(
                    db[catalog].filter((x) => match(label(x) + ar(x.area))),
                    (x) => (
                      <div className="row" key={x.id}>
                        {thumb(x.area, catalog === "services" ? x.id : null)}
                        <div className="grow">
                          {label(x)}
                          <small>{tab === 4 ? detail(x) : ar(x.area)}</small>
                        </div>
                        {icon(Pencil, t("Edit", "ویرایش"), () =>
                          sheet(catalog, x),
                        )}
                        {toggle(x.on, () => put(catalog, { ...x, on: !x.on }))}
                      </div>
                    ),
                  )}
                </div>
              </>
            )}
            {tab === 7 && (
              <>
                <form
                  className="box"
                  onSubmit={submit((f) => {
                    if (+f.close <= +f.open)
                      return alert(
                        t(
                          "Closing must follow opening",
                          "ساعت پایان باید بعد از شروع باشد",
                        ),
                      );
                    update({ ...f, open: +f.open, close: +f.close });
                    done();
                  })}
                >
                  <div className="between">
                    {t("Accept online bookings", "پذیرش رزرو آنلاین")}
                    {toggle(db.accept, () => update({ accept: !db.accept }))}
                  </div>
                  <small>
                    {t(
                      "Tehran time · existing visits are preserved",
                      "به وقت تهران · رزروهای قبلی حفظ می‌شوند",
                    )}
                  </small>
                  <div className="pair">
                    {["open", "close"].map((k, i) =>
                      field(
                        i
                          ? t("Closing hour", "ساعت پایان")
                          : t("Opening hour", "ساعت شروع"),
                        k,
                        db[k],
                        {
                          key: k,
                          type: "number",
                          min: 0,
                          max: 24,
                          required: true,
                        },
                      ),
                    )}
                  </div>
                  {field(
                    t("Home announcement (Persian)", "اعلان خانه (فارسی)"),
                    "fa",
                    db.fa,
                    { dir: "rtl" },
                  )}
                  {field(
                    t("Home announcement (English)", "اعلان خانه (انگلیسی)"),
                    "en",
                    db.en,
                    { dir: "ltr" },
                  )}
                  {ok()}
                </form>
                <div className="box">
                  <h3>
                    {t(
                      "Closed dates · tap to toggle",
                      "روزهای تعطیل · برای تغییر لمس کنید",
                    )}
                  </h3>
                  <div className="wrap">
                    {dates.map((d) => (
                      <button
                        key={d}
                        className={db.blocked.includes(d) ? "dark" : ""}
                        onClick={() =>
                          update({
                            blocked: db.blocked.includes(d)
                              ? db.blocked.filter((x) => x !== d)
                              : [...db.blocked, d],
                          })
                        }
                      >
                        {fmt(d)}
                      </button>
                    ))}
                  </div>
                </div>
                {btn(
                  t("Reset demo", "بازنشانی نسخه نمایشی"),
                  () => {
                    if (
                      confirm(
                        t(
                          "Erase all demo changes on this browser?",
                          "تمام تغییرات نمایشی این مرورگر پاک شوند؟",
                        ),
                      )
                    ) {
                      D(seed());
                      section(0);
                    }
                  },
                  null,
                  "danger",
                )}
              </>
            )}
          </section>
        </div>
      </>
    );
  }
  function contents({ kind: k, x }) {
    let ceo = page === 4,
      head = (y) => (
        <div className="between sheet-head" onPointerDown={drag}>
          <h2 id="dialog-title">{y}</h2>
          {icon(X, close, dismiss)}
        </div>
      ),
      num = { type: "number", min: 0, max: 1e9, required: true },
      req = { required: true, pattern: ".*\\S.*", maxLength: 46 },
      notes = (a, k, v) => (
        <label>
          {a}
          <textarea name={k} defaultValue={v} maxLength={800} />
        </label>
      ),
      change = t("Reschedule", "تغییر نوبت");
    if (k === "install")
      return (
        <>
          {head("SEVDA")}
          <img width="84" src="180.png" alt="" />
          <p>
            {t(
              "On iPhone, open in Safari, tap Share, then Add to Home Screen. On Android, choose Install app in the Chrome menu.",
              "در آیفون، سایت را در سافاری باز کنید و از منوی اشتراک‌گذاری، Add to Home Screen را بزنید. در اندروید از منوی کروم نصب برنامه را انتخاب کنید.",
            )}
          </p>
        </>
      );
    if (k === "book") {
      let b = draft,
        s = b.s,
        times = slots(s, b.staff, b.date, b);
      return (
        <>
          {head(b.id ? change : book)}
          {notice}
          {!db.accept && !ceo ? (
            <p>
              {t("Online reservations paused", "رزرو آنلاین متوقف شده است")}
            </p>
          ) : !s ? (
            empty
          ) : (
            <>
              {ceo && !b.id && (
                <>
                  <label>
                    {tabs[2]}
                    <select
                      value={b.client}
                      onChange={(e) =>
                        choose({ ...b, client: e.target.value }, s, b.staff)
                      }
                    >
                      {db.clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {name(c)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {tabs[4]}
                    <select
                      value={s.id}
                      onChange={(e) =>
                        choose(
                          b,
                          active.find((a) => a.id === e.target.value),
                        )
                      }
                    >
                      {active.map((a) => (
                        <option key={a.id} value={a.id}>
                          {label(a)}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              <div className="row">
                {thumb(s.area, s.id)}
                <div>
                  <strong>{label(s)}</strong>
                  <small>{detail(s)}</small>
                </div>
              </div>
              {db.team.filter((a) => a.area === s.area && a.on).length > 1 && (
                <label>
                  {tabs[5]}
                  <select
                    value={b.staff || ""}
                    onChange={(e) => choose(b, s, e.target.value)}
                  >
                    {db.team
                      .filter((a) => a.area === s.area && a.on)
                      .map((a) => (
                        <option key={a.id} value={a.id}>
                          {label(a)}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              <div className="slot-heading">
                <CalendarDays />
                {fmt(b.date, { month: "long", year: "numeric" })}
                <div className="date-controls">
                  {[-1, 1].map((sign) => (
                    <button
                      key={sign}
                      aria-label={
                        sign < 0
                          ? t("Previous dates", "روزهای قبل")
                          : t("Next dates", "روزهای بعد")
                      }
                      onClick={(e) => {
                        const rail =
                          e.currentTarget.closest(
                            ".slot-heading",
                          ).nextElementSibling;
                        rail.scrollBy({
                          left: sign * (en ? 1 : -1) * rail.clientWidth * 0.8,
                          behavior: matchMedia(
                            "(prefers-reduced-motion:reduce)",
                          ).matches
                            ? "instant"
                            : "smooth",
                        });
                      }}
                    >
                      {React.createElement(
                        sign > 0 === en ? ArrowRight : ArrowLeft,
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="dates">
                {dates.map((d, i) => (
                  <button
                    key={d}
                    aria-label={fmt(d)}
                    disabled={!slots(s, b.staff, d, b).length}
                    aria-pressed={d === b.date}
                    onClick={(e) => {
                      e.currentTarget.scrollIntoView({
                        block: "nearest",
                        inline: "center",
                        behavior: matchMedia("(prefers-reduced-motion:reduce)")
                          .matches
                          ? "instant"
                          : "smooth",
                      });
                      B({ ...b, date: d, start: null });
                    }}
                  >
                    <small>
                      {i === 0
                        ? t("Today", "امروز")
                        : fmt(d, { weekday: "short" })}
                    </small>
                    <strong>{fmt(d, { day: "numeric" })}</strong>
                    <small>{fmt(d, { month: "short" })}</small>
                  </button>
                ))}
              </div>
              <div className="slot-heading">
                <Clock />
                {t("Available times", "ساعت‌های خالی")}
                <small>{t("Tehran time", "به وقت تهران")}</small>
              </div>
              <div className="times" key={b.date}>
                {times.map((m) => (
                  <button
                    key={m}
                    aria-pressed={m === b.start}
                    className={m === b.start ? "dark" : ""}
                    onClick={() => B({ ...b, start: m })}
                  >
                    {digits(time(m))}
                  </button>
                ))}
              </div>
              {!times.length && (
                <p>{t("No slots for this team", "این تیم زمان خالی ندارد")}</p>
              )}
              <div className="commit">
                <div aria-live="polite" className="chosen" key={b.start}>
                  {times.includes(b.start) ? (
                    <>
                      <Check />
                      {fmt(b.date)} ·{" "}
                      <bdi dir="ltr">
                        {digits(time(b.start))} –{" "}
                        {digits(time(b.start + s.dur))}
                      </bdi>
                    </>
                  ) : times.length ? (
                    t("Choose a time", "یک ساعت انتخاب کنید")
                  ) : null}
                </div>
                <button
                  className="full dark"
                  disabled={!times.includes(b.start)}
                  onClick={() => {
                    if (!slots(s, b.staff, b.date, b).includes(b.start)) {
                      choose(b, s, b.staff);
                      return;
                    }
                    let visit = {
                      paid: false,
                      ...b,
                      id: b.id || uid(),
                      status: ceo ? 1 : 0,
                    };
                    put("bookings", visit);
                    M({ kind: "visit", x: visit, justSaved: true });
                  }}
                >
                  {t("Save demo booking", "ثبت رزرو نمایشی")}
                </button>
              </div>
            </>
          )}
        </>
      );
    }
    if (k === "visit") {
      let set = (status, p = x.paid) => {
        let visit = { ...x, status, paid: p };
        update({
          bookings: db.bookings.map((b) => (b.id === x.id ? visit : b)),
          clients: db.clients.map((c) =>
            c.id === x.client && status === 2 && x.status !== 2
              ? { ...c, points: c.points + 10 }
              : c,
          ),
        });
        sheet("visit", visit);
      };
      return (
        <>
          {head(label(x.s))}
          {modal.justSaved && (
            <div className="receipt" role="status">
              <CalendarCheck />
              {t("Demo booking saved", "نوبت نمایشی ثبت شد")}
            </div>
          )}
          {badge(bs, x.status)}
          <p>
            {name(client(x.client))} · {label(staff(x.staff))}
          </p>
          <h3>
            {fmt(x.date)} · {digits(time(x.start))}
          </h3>
          <p>
            {detail(x.s)} {x.s.price > 0 && " · " + (x.paid ? paid : unpaid)}
          </p>
          <small>#{x.id.slice(0, 8).toUpperCase()}</small>
          {notice}
          <div className="wrap">
            {x.status < 2 && (
              <>
                {ceo &&
                  x.status === 0 &&
                  btn(t("Confirm", "تأیید"), () => set(1), Check, "dark")}
                {ceo &&
                  x.status === 1 &&
                  btn(
                    t("Complete visit", "تکمیل مراجعه"),
                    () => set(2),
                    Check,
                    "dark",
                  )}
                {ceo && !x.paid && btn(bs[4], () => set(4))}
                {(ceo || db.accept) &&
                  btn(change, () => booking(x.s, x), CalendarDays)}
                {!x.paid ? (
                  btn(
                    t("Cancel booking", "لغو رزرو"),
                    () => {
                      if (
                        confirm(t("Cancel this booking?", "این رزرو لغو شود؟"))
                      )
                        set(3);
                    },
                    null,
                    "danger",
                  )
                ) : (
                  <small>
                    {t(
                      "Management must clear payment before cancellation.",
                      "قبل از لغو، مدیریت باید پرداخت را برگشت دهد.",
                    )}
                  </small>
                )}
              </>
            )}
            {ceo &&
              x.s.price > 0 &&
              x.status < 3 &&
              btn(
                x.paid
                  ? t("Clear payment", "برگشت پرداخت")
                  : t("Mark paid", "ثبت پرداخت"),
                () => set(x.status, !x.paid),
                Wallet,
              )}
            {!ceo && page !== 2 && btn(titles[2], () => go(2), UserRound)}
          </div>
        </>
      );
    }
    if (k === "client")
      return (
        <>
          {head(ceo ? tabs[2] : titles[2])}
          {notice}
          <form
            onSubmit={submit((f) => {
              put("clients", {
                ...x,
                ...f,
                id: x.id || uid(),
                en: x.name && f.name === name(x) ? x.en : "",
                name: x.name && f.name === name(x) ? x.name : f.name,
                points: ceo ? +f.points : x.points,
                vip: ceo ? !!f.vip : x.vip,
              });
              done();
            })}
          >
            {field(t("Name", "نام"), "name", x.name ? name(x) : "", req)}
            {field(
              t("Phone (optional)", "شماره تماس (اختیاری)"),
              "phone",
              x.phone,
              { type: "tel", dir: "ltr" },
            )}
            {field(t("Preferences", "ترجیحات"), "pref", x.pref)}
            {ceo && (
              <>
                {notes(t("Staff note", "یادداشت مدیریت"), "note", x.note)}
                {field(
                  t("Club points", "امتیاز باشگاه"),
                  "points",
                  x.points || 0,
                  num,
                )}
                <label className="row">
                  VIP
                  <input type="checkbox" name="vip" defaultChecked={x.vip} />
                </label>
              </>
            )}
            {ok()}
          </form>
          {ceo && x.id && (
            <>
              {title(tabs[1])}
              {list(
                ordered.filter((b) => b.client === x.id).reverse(),
                bookingRow,
              )}
              {title(tabs[3])}
              {list(
                db.requests.filter((r) => r.client === x.id),
                requestRow,
              )}
            </>
          )}
        </>
      );
    if (k === "request")
      return (
        <>
          {head(ar(x.area))}
          {badge(rs, x.status)}
          <p>
            {name(client(x.client))} · {fmt(x.date)}
          </p>
          <blockquote dir="auto">{(en && x.en) || x.msg}</blockquote>
          {ceo ? (
            <form
              onSubmit={submit((f) => {
                if (+f.status === 2 && !f.reply.trim())
                  return alert(t("Add a reply first", "ابتدا پاسخ را بنویسید"));
                put("requests", { ...x, ...f, status: +f.status });
                done();
              })}
            >
              {notes(t("Reply to member", "پاسخ به عضو"), "reply", x.reply)}
              <select name="status" defaultValue={x.status}>
                {options(rs)}
              </select>
              {ok()}
            </form>
          ) : (
            <p dir="auto">
              {x.reply || t("Awaiting a demo reply", "در انتظار پاسخ نمایشی")}
            </p>
          )}
        </>
      );
    return (
      <>
        {head(k === "services" ? tabs[4] : tabs[5])}
        <form
          onSubmit={submit((f) => {
            put(k, {
              on: true,
              ...x,
              ...f,
              id: x.id || uid(),
              area: x.area ?? +f.area,
              ...(k === "services" ? { price: +f.price, dur: +f.dur } : {}),
            });
            done();
          })}
        >
          {x.id ? <p>{ar(x.area)}</p> : areaSelect(0)}
          {field("نام فارسی", "fa", x.fa, { ...req, dir: "rtl" })}
          {field("English name", "en", x.en, { ...req, dir: "ltr" })}
          {k === "services" && (
            <>
              {field(price, "price", x.price, num)}
              {field(t("Duration (minutes)", "مدت (دقیقه)"), "dur", x.dur, {
                ...num,
                min: 5,
                max: 720,
              })}
            </>
          )}
          {ok()}
        </form>
      </>
    );
  }
  return (
    <>
      <header>
        <button className="brand" aria-label="SEVDA" onClick={() => go(0)}>
          <img src="mark.svg" />
          <img src="word.svg" />
        </button>
        <div className="tools">
          {btn(
            en ? "فا" : "EN",
            () => {
              Z("");
              E(!en);
            },
            Globe,
          )}
          <button
            className="panel"
            aria-label={page === 4 ? titles[0] : titles[4]}
            onClick={() => go(page === 4 ? 0 : 4)}
          >
            {page === 4 ? <Home /> : <LayoutDashboard />}
            <span>{page === 4 ? titles[0] : titles[4]}</span>
          </button>
        </div>
      </header>
      {volatile && (
        <p>
          {t(
            "Storage unavailable · temporary session",
            "ذخیره‌سازی در دسترس نیست · نشست موقت",
          )}
        </p>
      )}
      <main className={page > 0 && page < 4 ? "narrow" : ""} key={page}>
        {[home, services, profile, consult, admin][page]()}
      </main>
      <footer>
        {btn(t("Install SEVDA", "نصب سودا"), () => sheet("install"), Download)}
        {btn(titles[4], () => go(4), LayoutDashboard)}
        <a
          className="powered"
          dir="ltr"
          href="https://alphaa.agency"
          target="_blank"
          rel="noopener"
          aria-label="Powered by Alpha Agency"
        >
          <img src="alpha.webp" alt="" width="34" height="26" />
          <div>
            <small>Powered by</small>
            <b>Alpha Agency</b>
          </div>
          <span>© {new Date().getFullYear()} SEVDA</span>
        </a>
      </footer>
      {page !== 4 && (
        <nav className={nav ? "expanded" : ""}>
          <div inert={!nav} style={{ "--tab": page }}>
            {titles.slice(0, 4).map((a, i) => (
              <button
                key={i}
                aria-current={page === i ? "page" : undefined}
                onClick={() => go(i)}
              >
                {React.createElement(icons[i])}
                {a}
              </button>
            ))}
          </div>
          <button
            className="handle"
            aria-expanded={nav}
            aria-label={nav ? close : t("Menu", "منو")}
            onClick={() => N(!nav)}
          >
            <ChevronDown />
            <Menu />
          </button>
        </nav>
      )}
      <dialog
        aria-labelledby="dialog-title"
        onCancel={(e) => {
          e.preventDefault();
          dismiss();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dismiss();
        }}
      >
        {modal && (
          <div className={"sheet " + modal.kind} key={modal.kind}>
            {contents(modal)}
          </div>
        )}
      </dialog>
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
