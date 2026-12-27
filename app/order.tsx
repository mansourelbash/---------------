import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  type Config,
  defaults,
  quote,
  validate,
  services,
  shapes,
  shipping,
  today,
} from "@/lib/model";
import { api } from "@/lib/client";
export default function Order({
  c,
  initial,
  id,
  calc,
  wa,
}: {
  c: Config;
  initial: string;
  id: string;
  calc: boolean;
  wa: string;
}) {
  const [d, set] = useState(() =>
    defaults(c, c.enabled.includes(initial) ? initial : c.enabled[0], id),
  );
  const [step, go] = useState(0),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [ref, done] = useState("");
  const grave = d.الخدمة !== services[0],
    m = c.materials.find((v) => v.name === d.الخامة);
  const { lines, total } = quote(c, d);
  const change = (k: string, v: string) => {
    const next = { ...d, [k]: v };
    if (k === "المقاس" && v !== "خاص")
      for (const a of ["العرض", "الارتفاع", "السماكة"]) delete next[a];
    set(k === "الخدمة" ? defaults(c, v) : next);
    warn("");
  };
  function field(
    k: string,
    options?: string[],
    label = k,
    type = "text",
    optional = false,
  ) {
    const props = {
      value: d[k] || "",
      required: !optional,
      onChange: (e: { target: { value: string } }) => change(k, e.target.value),
    };
    return (
      <label key={k}>
        {label}
        {optional ? " (اختياري)" : ""}
        {options ? (
          <select {...props}>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : type === "area" ? (
          <Textarea {...props} maxLength={500} />
        ) : (
          <Input
            {...props}
            type={type}
            maxLength={100}
            min={type === "number" ? 1 : undefined}
            max={
              type === "date"
                ? today()
                : type === "number"
                  ? k === "العدد"
                    ? 50
                    : 1000
                  : undefined
            }
            pattern={type === "tel" ? "07[789][0-9]{7}" : undefined}
          />
        )}
      </label>
    );
  }
  const entries = Object.entries(d).filter(([, v]) => v);
  const msg = [
    "السلام عليكم، أرغب بطلب خدمة من " + c.name,
    "رقم الطلب: " + ref,
    ...entries.map(([k, v]) => k + ": " + v),
    "التقدير " + (c.demo ? "التجريبي " : "") + total,
    "يرجى تأكيد السعر وموعد التنفيذ.",
  ].join("\n");
  const next = (s: number) => {
    go(s);
    warn("");
    window.scrollTo(0, 0);
  };
  const idx = shapes.indexOf(d.الشكل);
  const [width, height] =
    d.المقاس === "خاص"
      ? [+d.العرض, +d.الارتفاع]
      : d.المقاس?.split("×").map(Number) || [];
  return (
    <section className="wrap">
      <h2>
        {calc ? "حاسبة الأسعار" : grave ? "بناء وترميم القبور" : "صمّم شاهدك"}
      </h2>
      <div className="workspace">
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!step) return next(1);
            const err = validate(c, d);
            if (err) return warn(err);
            if (step === 1) return next(2);
            wait(true);
            try {
              const r = await api("order", { d, status: total });
              done(r.ref);
              next(3);
            } catch (e) {
              warn((e as Error).message);
            } finally {
              wait(false);
            }
          }}
        >
          <h3>
            {
              [
                "١. المواصفات",
                "٢. بيانات الطلب",
                "٣. مراجعة الطلب",
                "تم حفظ طلبك",
              ][step]
            }
          </h3>
          {step === 0 && (
            <div className="fields">
              {field("الخدمة", c.enabled)}
              {field("الخامة", [
                ...c.materials.map((x) => x.name),
                ...(grave ? ["قصارة"] : []),
              ])}
              <label>
                تصميم مرجعي (اختياري)
                <select
                  value={d.التصميم}
                  onChange={(e) => change("التصميم", e.target.value)}
                >
                  <option value="">بدون</option>
                  {c.gallery.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.caption}
                    </option>
                  ))}
                </select>
              </label>
              {grave ? (
                <>
                  {["الطول", "العرض", "الارتفاع"].map((k) =>
                    field(k, undefined, k + " (سم)", "number"),
                  )}
                  {field("الشواهد", ["0", "1", "2"], "عدد الشواهد")}
                  {field("التغطية", ["مساحة ترابية", "تغطية كاملة"])}
                </>
              ) : (
                <>
                  {field("الشكل", c.shapes)}
                  {field(
                    "المقاس",
                    [...Object.keys(c.sizes), "خاص"],
                    "العرض × الارتفاع × السماكة (سم)",
                  )}
                  {d.المقاس === "خاص" &&
                    ["العرض", "الارتفاع", "السماكة"].map((k) =>
                      field(k, undefined, k + " (سم)", "number"),
                    )}
                  {field("العدد", undefined, "عدد الشواهد", "number")}
                  {field("الخط", Object.keys(c.fonts))}
                  {field("الإطار", ["بسيط", "مزخرف", "بدون"])}
                  {field("الصيغة", ["المرحوم", "المرحومة"])}
                  {field("العنوان", undefined, "عنوان الشاهد")}
                  {field("الاسم", undefined, "الاسم الكامل", "text", calc)}
                  {field("الكنية", undefined, "الكنية", "text", true)}
                  {field("الوفاة", undefined, "تاريخ الوفاة", "date", calc)}
                  {field("الميلاد", undefined, "تاريخ الميلاد", "date", true)}
                  {field(
                    "النص",
                    undefined,
                    "دعاء أو عبارة مخصصة",
                    "area",
                    true,
                  )}
                </>
              )}
              {field(
                "المحافظة",
                Object.keys(c.zones).filter((z) => !z.includes(" / ")),
              )}
              {field("الاستلام", shipping.slice(0, c.pickup ? 3 : 2))}
              {field("المنطقة", undefined, "المدينة أو المنطقة", "text", true)}
              {d.الخدمة !== services[3] && (
                <label>
                  <input
                    type="checkbox"
                    checked={!!d.تنظيف}
                    onChange={(e) =>
                      change("تنظيف", e.target.checked ? "نعم" : "")
                    }
                  />{" "}
                  تنظيف إضافي
                </label>
              )}
            </div>
          )}
          {step === 1 && (
            <div className="fields">
              {calc && !grave && (
                <>
                  {field("الاسم")}
                  {field("الوفاة", undefined, "تاريخ الوفاة", "date")}
                </>
              )}
              {field("العميل", undefined, "اسم مقدم الطلب")}
              {field("الهاتف", undefined, "الهاتف (07xxxxxxxx)", "tel")}
              {field("المنطقة", undefined, "المدينة أو المنطقة")}
              {field("المقبرة", undefined, "اسم المقبرة")}
              {field("ملاحظات", undefined, "ملاحظات", "area", true)}
            </div>
          )}
          {grave && step < 3 && (
            <p>
              يمكن إرفاق صور الحالة يدوياً في واتساب. التنفيذ مشروط بإمكانية
              العمل وموافقات المقبرة والجهات المعنية عند الحاجة.
            </p>
          )}
          {step === 2 && (
            <>
              {entries.map(([k, v]) => (
                <div key={k} className="line">
                  <b>{k}</b>
                  <span>{v}</span>
                </div>
              ))}
              <label>
                <input type="checkbox" required /> راجعت المواصفات وتهجئة
                الأسماء والتواريخ وأوافق على حفظ الطلب وفق{" "}
                <a href="/privacy" target="_blank">
                  سياسة الخصوصية
                </a>
                .
              </label>
            </>
          )}
          {step === 3 ? (
            <>
              <h3 dir="ltr">{ref}</h3>
              <p>
                اضغط إرسال داخل واتساب وأرفق الصور يدوياً إن وجدت. فتح المحادثة
                لا يؤكد استلام الطلب أو بدء التنفيذ.
              </p>
              <Button asChild>
                <a
                  target="_blank"
                  href={wa + "?text=" + encodeURIComponent(msg)}
                >
                  إرسال عبر واتساب
                </a>
              </Button>
            </>
          ) : (
            <>
              <p role="alert">{error}</p>
              <div className="actions mt-5">
                <Button disabled={busy}>
                  {busy
                    ? "جارٍ الحفظ…"
                    : [
                        "متابعة الطلب",
                        "مراجعة الطلب",
                        "حفظ وتجهيز رسالة واتساب",
                      ][step]}
                </Button>
                {step > 0 && (
                  <Button
                    type="button"
                    disabled={busy}
                    variant="outline"
                    onClick={() => next(step - 1)}
                  >
                    رجوع
                  </Button>
                )}
              </div>
            </>
          )}
        </form>
        <aside className="panel">
          {d.التصميم && (
            <img
              className="max-h-48 mx-auto mb-4"
              alt="التصميم المختار"
              src={"/media/" + d.التصميم + "?thumb"}
            />
          )}
          {!grave && (
            <>
              <div
                className="stone"
                style={{
                  backgroundColor: m?.color,
                  fontFamily: d.الخط === "أميري" ? "Amiri" : "Tajawal",
                  borderRadius:
                    idx === 2
                      ? "50% 50% 0 0 / 28% 28% 0 0"
                      : idx === 0
                        ? "50% 50% 0 0 / 18% 18% 0 0"
                        : "",
                  clipPath:
                    idx === 5
                      ? "polygon(50% 0,100% 13%,100% 100%,0 100%,0 13%)"
                      : idx === 1
                        ? "polygon(16% 0,84% 0,100% 12%,100% 100%,0 100%,0 12%)"
                        : "",
                  minHeight: Math.max(
                    230,
                    Math.min(460, (205 * height) / width || 330),
                  ),
                }}
              >
                <div
                  style={{
                    borderStyle:
                      d.الإطار === "بدون"
                        ? "none"
                        : d.الإطار === "مزخرف" || idx === 4
                          ? "double"
                          : "solid",
                  }}
                >
                  {(idx === 4 || d.الإطار === "مزخرف") && "❧ ❦ ☙"}
                  <div>{d.العنوان}</div>
                  {d.الصيغة} بإذن الله<h3>{d.الاسم || "الاسم الكامل"}</h3>
                  {d.الكنية && "(" + d.الكنية + ")"}
                  <hr />
                  {d.الميلاد && <div>الميلاد {d.الميلاد}</div>}
                  {d.الوفاة && <div>الوفاة {d.الوفاة}</div>}
                  {d.النص}
                </div>
              </div>
              <p className="text-center">
                معاينة تقريبية تحتاج اعتماداً قبل الحفر
              </p>
            </>
          )}
          <h3>التكلفة التقديرية</h3>
          {c.demo && <strong>أسعار تجريبية للاختبار فقط</strong>}
          {lines.map(([k, v]) => (
            <div className="line" key={k}>
              {k}
              <b>{v == null ? "حسب المعاينة" : v + " د.أ"}</b>
            </div>
          ))}
          <h3>{total}</h3>
          <p>{c.terms} السعر النهائي بعد المراجعة.</p>
        </aside>
      </div>
    </section>
  );
}
