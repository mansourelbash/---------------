export const services = [
  "تفصيل شاهد",
  "بناء جديد",
  "ترميم",
  "تنظيف",
  "قصارة",
  "استبدال شاهد",
];
export const stages = [
  "جديد",
  "قيد المراجعة",
  "بانتظار اعتماد الزبون",
  "مؤكد",
  "قيد التنفيذ",
  "جاهز",
  "تم التسليم",
  "ملغى",
];
export const categories = [
  "أشكال الشواهد",
  "حفر وزخارف",
  "بناء وتلبيس",
  "تصاميم كاملة",
  "شواهد حجرية",
  "شواهد رخامية",
];
export const shipping = ["توصيل وتركيب", "توصيل فقط", "استلام من المحل"];
export const shapes = [
  "قوس إسلامي",
  "زوايا مشطوفة",
  "قوس دائري",
  "مستطيل",
  "إطار مزخرف",
  "قوس مدبب",
];
export const seed = {
  name: "أثر",
  phone: "0786100760",
  title: "عناية وإتقان... وفاءً لمن رحلوا",
  intro:
    "نقدّم خدمات بناء وترميم القبور وتفصيل الشواهد الحجرية والرخامية، بعناية ودقّة في جميع محافظات الأردن.",
  about:
    "نقدم خدمات متكاملة ومتخصصة في بناء وترميم وصيانة القبور، وتفصيل وتركيب الشواهد الحجرية والرخامية، وحفر الأسماء والتواريخ والأدعية والعبارات حسب الطلب. نوفر مجموعة متنوعة من التصاميم والخامات التي تناسب مختلف الاحتياجات والميزانيات، مع الالتزام بجودة العمل ودقة التنفيذ واحترام حرمة المقابر. يمكنكم اختيار التصميم وتحديد المواصفات ومعرفة التكلفة وطلب الخدمة إلكترونياً بكل سهولة.",
  terms:
    "تشمل الخامة والحفر الأساسي. النقل والتركيب حسب اختيارك. تُراجع الضرائب إن وجدت عند التأكيد.",
  demo: true,
  pickup: false,
  enabled: services,
  shapes,
  materials: ["حجر طبيعي", "رخام أبيض", "رخام بيج", "رخام رمادي"].map(
    (name, i) => ({
      name,
      color: ["#eadcc0", "#fafafa", "#ead6bb", "#c6c9cb"][i],
      marker: (i ? 30 : 20) as number | null,
      build: (i ? 180 : 110) as number | null,
      repair: (i ? 90 : 60) as number | null,
    }),
  ),
  sizes: { "40×70×3": 0, "50×80×4": null } as Record<string, number | null>,
  fonts: { تجوال: 0, أميري: 0 } as Record<string, number | null>,
  extras: {
    "تنظيف إضافي": 15,
    "حفر مخصص": 0,
    "إطار مزخرف": 0,
    "تغطية كاملة": null,
  } as Record<string, number | null>,
  zones: Object.fromEntries(
    "عمان إربد الزرقاء المفرق جرش عجلون البلقاء مادبا الكرك الطفيلة معان العقبة"
      .split(" ")
      .map((z) => [z, [20, 10] as (number | null)[]]),
  ),
  gallery: Array.from({ length: 16 }, (_, i) => ({
    id: String(i + 1),
    caption: [
      "شاهد بقوس إسلامي",
      "نقش بقوس متدرج",
      "شاهد بزوايا مشطوفة",
      "شاهد دائري",
      "حفر دعاء",
      "إطار هندسي",
      "زخرفة نباتية",
      "محيط متدرج",
      "تشطيب بسيط",
      "تلبيس محيط القبر",
      "تصميم بشاهدين",
      "محيط مع عتبة",
      "تلبيس بنقشة بارزة",
      "تغطية كاملة",
      "إطار بسطح مفتوح",
      "نماذج شواهد",
    ][i],
    category:
      categories[
        i < 4 || i === 15 ? 0 : i < 7 ? 1 : i < 10 || i === 12 ? 2 : 3
      ],
  })),
};
export type Config = typeof seed;
export type Fields = Record<string, string>;
export const today = () =>
  new Date(Date.now() + 10800000).toISOString().slice(0, 10);
export function defaults(c: Config, s = c.enabled[0], id = ""): Fields {
  return {
    الخدمة: s,
    التصميم: id,
    الخامة: c.materials[0].name,
    المحافظة: Object.keys(c.zones)[0],
    الاستلام: shipping[0],
    ...(s === services[0]
      ? {
          الشكل: c.shapes[0],
          المقاس: Object.keys(c.sizes)[0],
          العدد: "1",
          الصيغة: "المرحوم",
          العنوان: "الدعاء",
          الإطار: "بسيط",
          الخط: Object.keys(c.fonts)[0],
        }
      : { الشواهد: "1", التغطية: "مساحة ترابية" }),
  };
}
export function quote(c: Config, d: Fields) {
  const lines: [string, number | null][] = [];
  const add = (k: string, n: number | null | undefined, q = 1) =>
    lines.push([k + (q > 1 ? " × " + q : ""), n == null ? null : n * q]);
  const m = c.materials.find((x) => x.name === d.الخامة),
    i = services.indexOf(d.الخدمة),
    q = +(i ? d.الشواهد : d.العدد);
  if (i) add(d.الخدمة, i === 1 ? m?.build : i === 2 ? m?.repair : null);
  if (q) add("شاهد", m?.marker, q);
  if (!i) {
    add("المقاس", c.sizes[d.المقاس], q);
    add("الخط", c.fonts[d.الخط], q);
    if (d.النص) add("حفر مخصص", c.extras["حفر مخصص"], q);
    if (d.الإطار === "مزخرف" || d.الشكل === shapes[4])
      add("إطار مزخرف", c.extras["إطار مزخرف"], q);
  }
  if (i && d.التغطية === "تغطية كاملة") add(d.التغطية, c.extras[d.التغطية]);
  if (i !== 3 && d.تنظيف) add("تنظيف إضافي", c.extras["تنظيف إضافي"]);
  const z = c.zones[d.المحافظة + " / " + d.المنطقة] || c.zones[d.المحافظة];
  add(
    d.الاستلام,
    d.الاستلام === shipping[2] ? 0 : z?.[shipping.indexOf(d.الاستلام)],
  );
  return {
    lines,
    total: lines.some((x) => x[1] == null)
      ? "يتطلب عرض سعر"
      : Number(lines.reduce((a, b) => a + (b[1] || 0), 0).toFixed(3)) + " د.أ",
  };
}
export function validate(c: Config, d: Fields) {
  const grave = d.الخدمة !== services[0],
    base = defaults(c, d.الخدمة);
  const keys = [
    ...Object.keys(base),
    "المنطقة",
    "المقبرة",
    "العميل",
    "الهاتف",
    "ملاحظات",
    "تنظيف",
    ...(grave
      ? ["الطول", "العرض", "الارتفاع"]
      : [
          "الاسم",
          "الكنية",
          "الوفاة",
          "الميلاد",
          "النص",
          ...(d.المقاس === "خاص" ? ["العرض", "الارتفاع", "السماكة"] : []),
        ]),
  ];
  if (
    Object.entries(d).some(
      ([k, v]) => !keys.includes(k) || typeof v !== "string" || v.length > 500,
    ) ||
    keys.some(
      (k) =>
        !["التصميم", "الكنية", "الميلاد", "النص", "ملاحظات", "تنظيف"].includes(
          k,
        ) && !d[k]?.trim(),
    )
  )
    return "راجع الحقول المطلوبة";
  if (!/^07[789]\d{7}$/.test(d.الهاتف)) return "أدخل رقم هاتف أردني صحيح";
  if (
    !c.enabled.includes(d.الخدمة) ||
    !Object.keys(c.zones).includes(d.المحافظة) ||
    !shipping.slice(0, c.pickup ? 3 : 2).includes(d.الاستلام) ||
    (!c.materials.some((m) => m.name === d.الخامة) &&
      !(grave && d.الخامة === "قصارة")) ||
    (d.التصميم && !c.gallery.some((g) => g.id === d.التصميم))
  )
    return "راجع الخيارات المتاحة";
  if (
    ["الطول", "العرض", "الارتفاع", "السماكة", "العدد"].some(
      (k) =>
        keys.includes(k) &&
        !(
          +d[k] >= 1 &&
          +d[k] <= (k === "العدد" ? 50 : 1000) &&
          Number.isInteger(+d[k])
        ),
    )
  )
    return "راجع المقاسات والعدد";
  if (grave) {
    if (
      !["0", "1", "2"].includes(d.الشواهد) ||
      !["مساحة ترابية", "تغطية كاملة"].includes(d.التغطية)
    )
      return "راجع مواصفات القبر";
  } else {
    if (
      !c.shapes.includes(d.الشكل) ||
      ![...Object.keys(c.sizes), "خاص"].includes(d.المقاس) ||
      !Object.keys(c.fonts).includes(d.الخط) ||
      !["بسيط", "مزخرف", "بدون"].includes(d.الإطار) ||
      !["المرحوم", "المرحومة"].includes(d.الصيغة)
    )
      return "راجع مواصفات الشاهد";
    if (
      [d.الميلاد, d.الوفاة].some(
        (v) =>
          v &&
          (!/^\d{4}-\d\d-\d\d$/.test(v) ||
            !Number.isFinite(Date.parse(v)) ||
            new Date(v).toISOString().slice(0, 10) !== v ||
            v > today()),
      ) ||
      d.الميلاد > d.الوفاة
    )
      return "تحقق من تاريخ الميلاد والوفاة";
  }
  return "";
}
