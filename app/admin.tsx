import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/client";
import { type Config, services, categories, stages, shapes } from "@/lib/model";
type Row = {
  id: string;
  created: number;
  status: string;
  details: string;
  total: string;
};
export default function Admin({ c }: { c: Config }) {
  const [rows, list] = useState<Row[] | null>(null),
    [v, set] = useState(c),
    [q, search] = useState(""),
    [status, filter] = useState(""),
    [error, tell] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    api("list")
      .then((r) => list(r.orders))
      .catch(() => {});
  }, []);
  async function run(action: string, body: object = {}) {
    wait(true);
    tell("");
    try {
      const r = await api(action, body);
      if (action === "save" || action === "logout") return location.reload();
      if (action === "login") list((await api("list")).orders);
      else if (action === "upload")
        set({
          ...v,
          gallery: [
            ...v.gallery,
            { id: r.id, category: categories[0], caption: "تصميم جديد" },
          ],
        });
      else list(r.orders);
    } catch (e) {
      tell((e as Error).message);
    } finally {
      wait(false);
    }
  }
  const shown =
    rows?.filter(
      (r) => (r.details + r.id).includes(q) && (!status || r.status === status),
    ) || [];
  function csv() {
    const data = [
      ["الرقم", "التاريخ", "الحالة", "التقدير", "التفاصيل"],
      ...shown.map((r) => [
        r.id,
        new Date(r.created).toISOString(),
        r.status,
        r.total,
        r.details,
      ]),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          "\ufeff" +
            data
              .map((row) =>
                row.map((x) => '"' + x.replaceAll('"', '""') + '"').join(","),
              )
              .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "orders.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  function edit(fn: (x: Config) => void) {
    const x = structuredClone(v);
    fn(x);
    set(x);
  }
  const price = (
    label: string,
    n: number | null,
    on: (x: Config, a: number | null) => void,
  ) => (
    <label key={label}>
      {label}
      <Input
        type="number"
        min={0}
        step="0.001"
        placeholder="عرض سعر"
        value={n ?? ""}
        onChange={(e) =>
          edit((x) => on(x, e.target.value === "" ? null : +e.target.value))
        }
      />
    </label>
  );
  return (
    <section className="wrap narrow">
      <h2>إدارة {c.name}</h2>
      {!rows ? (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            run("login", {
              password: new FormData(e.currentTarget).get("password"),
            });
          }}
        >
          <label>
            كلمة المرور
            <Input required name="password" type="password" />
          </label>
          <Button disabled={busy}>دخول</Button>
        </form>
      ) : (
        <>
          <div className="actions">
            <Button onClick={() => run("logout")}>خروج</Button>
            <Button onClick={csv}>تصدير CSV</Button>
          </div>
          <h3>الطلبات</h3>
          <Input
            placeholder="بحث بالرقم أو الاسم أو الهاتف"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select value={status} onChange={(e) => filter(e.target.value)}>
            <option value="">جميع الحالات</option>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {!shown.length && <p>لا توجد طلبات مطابقة</p>}
          {shown.map((r) => (
            <details key={r.id}>
              <summary>
                {r.id} • {r.status} • {r.total}
              </summary>
              {new Date(r.created).toLocaleString("ar-JO")}
              {Object.entries(JSON.parse(r.details)).map(([k, a]) => (
                <p key={k}>
                  {k} — {String(a)}
                </p>
              ))}
              <select
                value={r.status}
                onChange={(e) =>
                  run("update", { id: r.id, status: e.target.value })
                }
              >
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <Button
                onClick={() =>
                  confirm("حذف الطلب نهائياً؟") && run("delete", { id: r.id })
                }
              >
                حذف
              </Button>
            </details>
          ))}
          <h3>إعدادات الموقع</h3>
          <details>
            <summary>الهوية والمحتوى والخدمات</summary>
            {(
              ["name", "phone", "title", "intro", "about", "terms"] as const
            ).map((k, i) => (
              <label key={k}>
                {
                  [
                    "الاسم",
                    "الهاتف",
                    "العنوان",
                    "المقدمة",
                    "من نحن",
                    "شروط التسعير",
                  ][i]
                }
                <Textarea
                  value={v[k]}
                  onChange={(e) => set({ ...v, [k]: e.target.value })}
                />
              </label>
            ))}
            {(["enabled", "shapes"] as const).map((k) => (
              <div key={k} className="actions">
                {(k === "enabled" ? services : shapes).map((s) => (
                  <label key={s}>
                    <input
                      type="checkbox"
                      checked={v[k].includes(s)}
                      onChange={() =>
                        edit(
                          (x) =>
                            (x[k] = x[k].includes(s)
                              ? x[k].filter((a) => a !== s)
                              : [...x[k], s]),
                        )
                      }
                    />{" "}
                    {s}
                  </label>
                ))}
              </div>
            ))}
            <label>
              <input
                type="checkbox"
                checked={v.demo}
                onChange={() => set({ ...v, demo: !v.demo })}
              />{" "}
              الأسعار تجريبية
            </label>
            <label>
              <input
                type="checkbox"
                checked={v.pickup}
                onChange={() => set({ ...v, pickup: !v.pickup })}
              />{" "}
              الاستلام من المحل متاح
            </label>
          </details>
          <details>
            <summary>الخامات والأسعار والمقاسات</summary>اترك السعر فارغاً لطلب
            عرض سعر
            {v.materials.map((m, i) => (
              <div className="fields" key={i}>
                <label>
                  الخامة
                  <Input
                    value={m.name}
                    onChange={(e) =>
                      edit((x) => (x.materials[i].name = e.target.value))
                    }
                  />
                </label>
                <Input
                  type="color"
                  value={m.color}
                  onChange={(e) =>
                    edit((x) => (x.materials[i].color = e.target.value))
                  }
                />
                {(["marker", "build", "repair"] as const).map((k, j) =>
                  price(["شاهد", "بناء", "ترميم"][j], m[k], (x, a) => {
                    x.materials[i][k] = a;
                  }),
                )}
                <button onClick={() => edit((x) => x.materials.splice(i, 1))}>
                  حذف الخامة
                </button>
              </div>
            ))}
            <Button
              onClick={() =>
                edit((x) =>
                  x.materials.push({ ...x.materials[0], name: "خامة جديدة" }),
                )
              }
            >
              إضافة خامة
            </Button>
            {(["sizes", "fonts", "extras"] as const).map((k, j) => (
              <div key={k}>
                <h3>{["المقاسات", "الخطوط", "الإضافات"][j]}</h3>
                <div className="fields">
                  {Object.entries(v[k]).map(([key, n]) => (
                    <div key={key}>
                      {price(key, n, (x, a) => (x[k][key] = a))}
                      {!j && (
                        <button
                          onClick={() => edit((x) => delete x.sizes[key])}
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <Button
              onClick={() => {
                const key = prompt(
                  "العرض×الارتفاع×السماكة مثل 40×70×3",
                )?.replaceAll("x", "×");
                if (key && /^[1-9]\d{0,2}×[1-9]\d{0,2}×[1-9]\d{0,2}$/.test(key))
                  edit((x) => (x.sizes[key] = null));
              }}
            >
              إضافة مقاس
            </Button>
          </details>
          <details>
            <summary>رسوم التوصيل حسب المحافظة والمنطقة</summary>
            {Object.entries(v.zones).map(([z, fees]) => (
              <div key={z} className="fields">
                {fees.map((f, i) =>
                  price(
                    z + (i ? " توصيل" : " توصيل وتركيب"),
                    f,
                    (x, a) => (x.zones[z][i] = a),
                  ),
                )}
                {z.includes(" / ") && (
                  <button onClick={() => edit((x) => delete x.zones[z])}>
                    حذف
                  </button>
                )}
              </div>
            ))}
            <Button
              onClick={() => {
                const k = prompt("مثال إربد / الرمثا");
                if (k?.includes(" / ") && v.zones[k.split(" / ")[0]])
                  edit((x) => (x.zones[k] = [null, null]));
              }}
            >
              إضافة منطقة
            </Button>
          </details>
          <details>
            <summary>معرض الصور</summary>
            <label>
              رفع صورة حتى ٤ ميغابايت
              <Input
                type="file"
                accept="image/jpeg,image/webp,image/png"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f)
                    f.size > 4194304 ? tell("الصورة كبيرة") : run("upload", f);
                }}
              />
            </label>
            {v.gallery.map((g, i) => (
              <div key={g.id} className="fields">
                {c.gallery.some((a) => a.id === g.id) ? (
                  <img
                    alt={g.caption}
                    width="90"
                    src={"/media/" + g.id + "?thumb"}
                  />
                ) : (
                  <span>تم الرفع، احفظ لإظهار الصورة</span>
                )}
                <div>
                  <Input
                    value={g.caption}
                    onChange={(e) =>
                      edit((x) => (x.gallery[i].caption = e.target.value))
                    }
                  />
                  <select
                    value={g.category}
                    onChange={(e) =>
                      edit((x) => (x.gallery[i].category = e.target.value))
                    }
                  >
                    {categories.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                  <div className="row">
                    <button
                      disabled={!i}
                      onClick={() =>
                        edit((x) =>
                          x.gallery.splice(i - 1, 0, ...x.gallery.splice(i, 1)),
                        )
                      }
                    >
                      تحريك لأعلى
                    </button>
                    <button onClick={() => edit((x) => x.gallery.splice(i, 1))}>
                      إزالة
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </details>
          <Button disabled={busy} onClick={() => run("save", { d: v })}>
            حفظ الإعدادات والصور
          </Button>
        </>
      )}
      <p role="alert">{busy ? "جارٍ التنفيذ…" : error}</p>
    </section>
  );
}
