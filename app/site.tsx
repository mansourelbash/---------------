"use client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Phone,
  PenTool,
  BrickWall,
  Paintbrush,
  Flower2,
  Plus,
  ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Config, services, categories } from "@/lib/model";
import Order from "./order";
import Admin from "./admin";
const nav = [
  ["home", "الرئيسية"],
  ["services", "خدماتنا"],
  ["design", "صمّم شاهدك"],
  ["gallery", "معرض الأعمال"],
  ["calc", "حاسبة الأسعار"],
  ["about", "من نحن"],
];
function WA() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M4 17a10 10 0 1 1 3 3L2 22Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8 6.4c-4 2.2 1.8 10.4 7.1 11 2 .2 3-2.4 2.5-2.9l-2.9-1.4-1.4 1.4q-2.5-1-3.8-3.7l1.1-1.3-1.3-3.1Z"
      />
    </svg>
  );
}
function Logo({ name }: { name: string }) {
  return (
    <a href="/" className="logo">
      <svg
        width="47"
        height="57"
        viewBox="0 0 48 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M3 55V26Q3 14 24 3Q45 14 45 26V55H3ZM9 49V27Q9 18 24 10Q39 18 39 27V49Z" />
        <g stroke="#ad8b51">
          <path d="M24 49V22m0 20q-10-2-10-10 9 1 10 10Zm0-6q9-2 10-10-9 1-10 10Zm0-6q-7-6 0-12 6 6 0 12Z" />
        </g>
      </svg>
      <span>
        <b>{name}</b>
        <small>لخدمات القبور والشواهد</small>
      </span>
    </a>
  );
}
const cards = [
  ["تفصيل الشواهد", "تصميم وحفر الشواهد الحجرية والرخامية", 16, PenTool],
  ["بناء وتلبيس القبور", "بناء محيط القبر وتلبيسه حسب الطلب", 8, BrickWall],
  [
    "الترميم والصيانة",
    "تجديد القبور المتضررة واستبدال الشواهد",
    10,
    Paintbrush,
  ],
  ["التنظيف والعناية", "تنظيف القبور وإعادة تأهيلها", 15, Flower2],
] as const;
export default function Site({
  c,
  start = "home",
}: {
  c: Config;
  start?: string;
}) {
  const [route, set] = useState(start),
    [menu, toggle] = useState(false),
    [slide, move] = useState(0),
    [filter, choose] = useState("الكل"),
    [zoom, show] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const [page, n, id] = route.split("/");
  const wa = "https://wa.me/962" + c.phone.slice(1);
  useEffect(() => {
    function go() {
      const r = location.hash.slice(1) || start;
      set(r);
      toggle(false);
      dialog.current?.close();
      document.title =
        c.name +
        " | " +
        (nav.find((a) => a[0] === r)?.[1] ||
          (
            {
              order: "طلب خدمة",
              admin: "الإدارة",
              privacy: "الخصوصية",
              faq: "الأسئلة الشائعة",
              contact: "تواصل معنا",
            } as Record<string, string>
          )[r.split("/")[0]] ||
          "خدمات القبور والشواهد");
      requestAnimationFrame(() =>
        window.scrollTo(
          0,
          r === "home" ? 0 : document.getElementById(r)?.offsetTop || 0,
        ),
      );
    }
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  const home = ["home", "services", "about", "faq", "contact"].includes(page);
  const photos = c.gallery.filter(
    (g) => filter === "الكل" || g.category === filter,
  );
  const featured = ["11", "9", "15", "8"]
    .map((k) => c.gallery.find((g) => g.id === k))
    .filter(Boolean);
  const heroes = featured.length ? featured : c.gallery.slice(0, 4);
  const hero = heroes[slide] || c.gallery[0],
    active = photos[zoom];
  return (
    <>
      <header>
        <div className="wrap row">
          <Logo name={c.name} />
          <nav className={menu ? "open" : ""}>
            {nav.map(([r, t]) => (
              <a
                key={r}
                className={page === r ? "active" : ""}
                onClick={() => toggle(false)}
                href={
                  ["design", "gallery", "calc"].includes(r) ? "/" + r : "/#" + r
                }
              >
                {t}
              </a>
            ))}
          </nav>
          <Button asChild>
            <a href="/#contact">
              <Phone />
              تواصل معنا
            </a>
          </Button>
          <button
            className="mobile"
            aria-label="القائمة"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        {home && (
          <>
            <div className="hero">
              {hero && (
                <img
                  key={hero.id}
                  className="scene"
                  src={"/media/" + hero.id}
                  alt={hero.caption}
                />
              )}
              <div className="wrap">
                <div className="copy">
                  <div className="eyebrow">
                    <span />
                    خدمات القبور والشواهد في الأردن
                  </div>
                  <h1>
                    {c.title.split("...")[0]}
                    {c.title.includes("...") && (
                      <>
                        ...
                        <br />
                        <em>{c.title.split("...")[1]}</em>
                      </>
                    )}
                  </h1>
                  <p>{c.intro}</p>
                  <div className="actions">
                    <Button asChild>
                      <a href="#services">
                        اطلب خدمتك الآن <ArrowLeft />
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <a href={wa} target="_blank">
                        <WA />
                        تواصل عبر واتساب
                      </a>
                    </Button>
                  </div>
                </div>
                {heroes.length > 1 && (
                  <div className="slides">
                    <button
                      aria-label="السابق"
                      onClick={() =>
                        move((slide + heroes.length - 1) % heroes.length)
                      }
                    >
                      <ChevronRight />
                    </button>
                    {heroes.map((g, i) => (
                      <button
                        key={i}
                        aria-label={"صورة " + (i + 1)}
                        className={i === slide ? "on" : ""}
                        onClick={() => move(i)}
                      />
                    ))}
                    <button
                      aria-label="التالي"
                      onClick={() => move((slide + 1) % heroes.length)}
                    >
                      <ChevronLeft />
                    </button>
                  </div>
                )}
              </div>
            </div>
            <section id="services" className="wrap">
              <h2>خدماتنا</h2>
              <div className="cards">
                {cards.map(([title, desc, pic, Icon], i) => {
                  const g =
                    c.gallery.find((g) => g.id === String(pic)) || c.gallery[i];
                  return (
                    c.enabled.includes(services[i]) && (
                      <a
                        key={i}
                        href={
                          i === 1
                            ? "/build"
                            : i === 0
                              ? "/design"
                              : "#order/" + i
                        }
                      >
                        <Card>
                          {g && (
                            <img
                              src={"/media/" + g.id + "?thumb"}
                              alt={g.caption}
                            />
                          )}
                          <div>
                            <i>
                              <Icon />
                            </i>
                            <h3>{title}</h3>
                            <p>{desc}</p>
                            <strong>
                              طلب الخدمة <ArrowLeft size={17} />
                            </strong>
                          </div>
                        </Card>
                      </a>
                    )
                  );
                })}
              </div>
              <div className="actions justify-center mt-7">
                {c.enabled.includes(services[4]) && (
                  <a href="#order/4">أعمال القصارة والتشطيب</a>
                )}
                {c.enabled.includes(services[5]) && (
                  <a href="#order/5">استبدال شاهد</a>
                )}
              </div>
            </section>
          </>
        )}
        {(home || page === "gallery") && (
          <section className="tint">
            <div className="wrap">
              <h2>معرض الأعمال</h2>
              {!home && (
                <div className="actions justify-center mb-7">
                  {["الكل", ...new Set(c.gallery.map((g) => g.category))].map(
                    (k) => (
                      <Button
                        key={k}
                        variant={filter === k ? "default" : "outline"}
                        onClick={() => {
                          choose(k);
                          show(0);
                        }}
                      >
                        {k}
                      </Button>
                    ),
                  )}
                </div>
              )}
              <div className="cards gallery">
                {(home
                  ? c.gallery.length < 10
                    ? c.gallery.slice(0, 4)
                    : [...c.gallery.slice(0, 2), ...c.gallery.slice(8, 10)]
                  : photos
                ).map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      show(photos.indexOf(g));
                      dialog.current?.showModal();
                    }}
                  >
                    <img
                      loading="lazy"
                      alt={g.caption}
                      src={"/media/" + g.id + "?thumb"}
                    />
                    <span>
                      {g.caption}
                      <ZoomIn />
                    </span>
                  </button>
                ))}
              </div>
              {!photos.length && <p>لا توجد صور حالياً</p>}
              {home && (
                <div className="mt-8 text-center">
                  <Button asChild>
                    <a href="/gallery">
                      جميع الأعمال <ArrowLeft />
                    </a>
                  </Button>
                </div>
              )}
              <dialog ref={dialog}>
                {active && (
                  <>
                    <button
                      aria-label="إغلاق"
                      onClick={() => dialog.current?.close()}
                    >
                      <X />
                    </button>
                    <img src={"/media/" + active.id} alt={active.caption} />
                    <div className="row">
                      <button
                        aria-label="السابق"
                        onClick={() =>
                          show((zoom + photos.length - 1) % photos.length)
                        }
                      >
                        <ChevronRight />
                      </button>
                      {active.caption} • {active.id}
                      <button
                        aria-label="التالي"
                        onClick={() => show((zoom + 1) % photos.length)}
                      >
                        <ChevronLeft />
                      </button>
                    </div>
                    <Button asChild>
                      <a
                        href={
                          "#order/" +
                          ([categories[2], categories[3]].includes(
                            active.category,
                          )
                            ? 1
                            : 0) +
                          "/" +
                          active.id
                        }
                      >
                        اطلب تصميماً مشابهاً
                      </a>
                    </Button>
                  </>
                )}
              </dialog>
            </div>
          </section>
        )}
        {home && (
          <>
            <section className="wrap narrow" id="about">
              <h2>من نحن</h2>
              <p>{c.about}</p>
              <div className="row benefits">
                <b>جودة التنفيذ</b>
                <b>تخصيص حسب الطلب</b>
                <b>تغطية المملكة</b>
              </div>
              <h2>كيف تطلب الخدمة؟</h2>
              <p>
                ١. اختر الخدمة والتصميم والخامة. <br />
                ٢. أدخل المواصفات وراجع التكلفة التقديرية. <br />
                ٣. أرسل الطلب عبر واتساب لتأكيد السعر والتصميم وموعد التنفيذ
                والتسليم.
              </p>
            </section>
            <section id="faq" className="tint">
              <div className="wrap narrow">
                <h2>الأسئلة الشائعة</h2>
                {[
                  [
                    "هل يتوفر التوصيل إلى محافظتي؟",
                    "نغطي جميع محافظات الأردن، وتتحدد الرسوم بحسب الموقع.",
                  ],
                  [
                    "هل يمكنني التركيب بنفسي؟",
                    "نعم، اختر التوصيل فقط عند الطلب.",
                  ],
                  [
                    "متى يبدأ الحفر؟",
                    "بعد اعتماد النص والتصميم والسعر والموعد معك عبر واتساب.",
                  ],
                  [
                    "هل يلزم الدفع الإلكتروني؟",
                    "لا، تُرتب طريقة الدفع عند تأكيد الطلب.",
                  ],
                ].map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <Plus />
                    </summary>
                    {a}
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
        {["design", "order", "calc"].includes(page) && (
          <Order
            key={route}
            c={c}
            initial={services[Number(n) || 0]}
            id={id}
            calc={page === "calc"}
            wa={wa}
          />
        )}
        {page === "admin" && <Admin c={c} />}
        {page === "privacy" && (
          <section className="wrap narrow">
            <h2>سياسة الخصوصية</h2>نحفظ بيانات الاتصال والموقع ومواصفات الطلب
            بعد موافقتك لمتابعة الخدمة فقط. يقتصر الوصول على الإدارة وتحذف
            الطلبات بعد ١٨٠ يوماً عند تشغيل واجهة الطلبات. لطلب الحذف اتصل بنا.
            عند فتح رابط واتساب تُمرّر تفاصيل الطلب إلى واتساب لإعداد الرسالة
            وتطبق سياسة خصوصيته. لا نرفع صور الحالة تلقائياً.
          </section>
        )}
      </main>
      <footer id="contact">
        <div className="wrap row">
          <Logo name={c.name} />
          <a href={"tel:" + c.phone}>
            <Phone />
            {c.phone}
          </a>
          <a href={wa}>
            <WA />
            واتساب
          </a>
          <a href="/#faq">الأسئلة الشائعة</a>
          <a href="/privacy">الخصوصية</a>
          <a href="/admin">الإدارة</a>
        </div>
      </footer>
      <a href={wa} target="_blank" className="float" aria-label="واتساب">
        <WA />
      </a>
    </>
  );
}
