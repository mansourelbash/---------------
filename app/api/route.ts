import { NextRequest, NextResponse } from "next/server";
import { randomUUID, randomBytes } from "node:crypto";
import sharp from "sharp";
import { database, config, cloud, unavailable, purge } from "@/lib/db";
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
    if (unavailable)
      return NextResponse.json(
        { error: "التخزين غير متصل حالياً، يرجى التواصل عبر واتساب" },
        { status: 503 },
      );
    const db = await database();
    await purge(db);
    const token = req.cookies.get("athar")?.value || "";
    const admin = !!(
      await db.execute({
        sql: "SELECT token FROM sessions WHERE token=? AND expires>?",
        args: [token, Date.now()],
      })
    ).rows.length;
    const file = req.headers.get("content-type")?.startsWith("image/");
    if (file && admin) {
      const id = randomUUID();
      const image = await sharp(Buffer.from(await req.arrayBuffer()), {
        limitInputPixels: 24000000,
      })
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp()
        .toBuffer();
      if (cloud) {
        if (image.length > 3000000) return fail("حجم الصورة كبير");
        await db.execute({
          sql: "INSERT INTO photos VALUES(?,?)",
          args: [id, image],
        });
      } else
        await (
          await import("node:fs/promises")
        ).writeFile("data/" + id + ".webp", image);
      return ok({ id });
    }
    const { action, d, id, status, password } = await req.json();
    const c = await config();
    if (action === "login" || action === "order") {
      const key = action + ":" + (req.headers.get("x-real-ip") || "local");
      await db.execute({
        sql: "INSERT INTO limits VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1",
        args: [key, Date.now() + 600000],
      });
      if (
        Number(
          (
            await db.execute({
              sql: "SELECT count FROM limits WHERE key=?",
              args: [key],
            })
          ).rows[0].count,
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
        await db.execute({
          sql: "INSERT INTO sessions VALUES (?,?)",
          args: [session, Date.now() + 28800000],
        });
        const res = ok();
        res.cookies.set("athar", session, {
          httpOnly: true,
          sameSite: "strict",
          secure: !!process.env.VERCEL || process.env.HTTPS_ONLY === "1",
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
      await db.execute({
        sql: "INSERT INTO orders VALUES(?,?,?,?,?)",
        args: [
          ref,
          Date.now(),
          stages[0],
          JSON.stringify(d),
          (c.demo ? "تجريبي • " : "") + total,
        ],
      });
      return ok({ ref, total });
    }
    if (!admin) return fail("يلزم تسجيل الدخول");
    if (action === "logout") {
      await db.execute({
        sql: "DELETE FROM sessions WHERE token=?",
        args: [token],
      });
      return ok();
    }
    if (action === "update" && stages.includes(status))
      await db.execute({
        sql: "UPDATE orders SET status=? WHERE id=?",
        args: [status, id],
      });
    if (action === "delete")
      await db.execute({ sql: "DELETE FROM orders WHERE id=?", args: [id] });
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
      await db.execute({
        sql: "UPDATE config SET json=? WHERE id=1",
        args: [JSON.stringify(v)],
      });
      return ok();
    }
    return ok({
      orders: (await db.execute("SELECT * FROM orders ORDER BY created DESC"))
        .rows,
    });
  } catch {
    return fail();
  }
}
