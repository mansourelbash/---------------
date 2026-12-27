import { NextRequest, NextResponse } from "next/server";
import { randomUUID, randomBytes } from "node:crypto";
import sharp from "sharp";
import { db, config, purge } from "@/lib/db";
import { quote, validate, stages, services, type Config } from "@/lib/model";
const fail = (error = "تعذر إتمام العملية") =>
  NextResponse.json({ error }, { status: 400 });
const ok = (data: object = {}) =>
  NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
export async function POST(req: NextRequest) {
  try {
    if (
      req.headers.get("x-athar") !== "1" ||
      req.headers.get("sec-fetch-site") === "cross-site" ||
      Number(req.headers.get("content-length") ?? Infinity) > 4500000
    )
      return fail();
    purge();
    const token = req.cookies.get("athar")?.value || "";
    const admin = !!db
      .prepare("SELECT token FROM sessions WHERE token=?")
      .get(token);
    const file = req.headers.get("content-type")?.startsWith("image/");
    if (file && admin) {
      const id = randomUUID();
      await sharp(Buffer.from(await req.arrayBuffer()), {
        limitInputPixels: 24000000,
      })
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp()
        .toFile("data/" + id + ".webp");
      return ok({ id });
    }
    const { action, d, id, status, password } = await req.json();
    const c = config();
    if (action === "login" || action === "order") {
      const key = action + ":" + (req.headers.get("x-real-ip") || "local");
      db.prepare(
        "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1",
      ).run(key, Date.now() + 600000);
      if (
        Number(
          db.prepare("SELECT count FROM limits WHERE key=?").get(key)!.count,
        ) > 12
      )
        return fail("حاول مجدداً بعد عشر دقائق");
      if (action === "login") {
        if (
          !process.env.ADMIN_PASSWORD ||
          password !== process.env.ADMIN_PASSWORD
        )
          return fail("كلمة المرور غير صحيحة");
        const session = randomBytes(32).toString("hex");
        db.prepare("INSERT INTO sessions VALUES (?,?)").run(
          session,
          Date.now() + 28800000,
        );
        const res = ok();
        res.cookies.set("athar", session, {
          httpOnly: true,
          sameSite: "strict",
          secure: process.env.HTTPS_ONLY === "1",
          maxAge: 28800,
          path: "/",
        });
        return res;
      }
      const error = validate(c, d);
      if (error) return fail(error);
      const total = quote(c, d).total;
      if (status !== total) return fail("تغير السعر، حدّث الصفحة قبل المتابعة");
      const ref = "AT-" + randomBytes(6).toString("hex").toUpperCase();
      db.prepare("INSERT INTO orders VALUES(?,?,?,?,?)").run(
        ref,
        Date.now(),
        stages[0],
        JSON.stringify(d),
        (c.demo ? "تجريبي • " : "") + total,
      );
      return ok({ ref, total });
    }
    if (!admin) return fail("يلزم تسجيل الدخول");
    if (action === "logout") {
      db.prepare("DELETE FROM sessions WHERE token=?").run(token);
      return ok();
    }
    if (action === "update" && stages.includes(status))
      db.prepare("UPDATE orders SET status=? WHERE id=?").run(status, id);
    if (action === "delete")
      db.prepare("DELETE FROM orders WHERE id=?").run(id);
    if (action === "save") {
      const v = d as Config;
      const valid = (n: unknown) =>
        n === null || (typeof n === "number" && n >= 0 && n < 100000);
      if (
        !/^07[789]\d{7}$/.test(v.phone) ||
        !v.name.trim() ||
        !v.enabled.length ||
        !v.enabled.every((s) => services.includes(s)) ||
        !v.materials.length ||
        v.materials.some(
          (m) => !m.name.trim() || ![m.marker, m.build, m.repair].every(valid),
        ) ||
        !v.shapes.length ||
        !Object.keys(v.sizes).length ||
        !Object.keys(v.zones).length ||
        ![
          ...Object.values(v.zones).flat(),
          ...Object.values(v.fonts),
          ...Object.values(v.sizes),
          ...Object.values(v.extras),
        ].every(valid) ||
        v.gallery.some((g) => !/^[-a-f0-9]+$/.test(g.id))
      )
        return fail("راجع البيانات والأسعار ورقم الهاتف");
      db.prepare("UPDATE config SET json=? WHERE id=1").run(JSON.stringify(v));
      return ok();
    }
    return ok({
      orders: db.prepare("SELECT * FROM orders ORDER BY created DESC").all(),
    });
  } catch {
    return fail();
  }
}
