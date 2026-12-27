import sharp from "sharp";
import { readFile } from "node:fs/promises";
sharp.cache({ files: 0 });
import { config, database, cloud } from "@/lib/db";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (
    !/^[0-9a-f-]+$/.test(id) ||
    !(await config()).gallery.some((g) => g.id === id)
  )
    return new Response(null, { status: 404 });
  try {
    const w = new URL(req.url).searchParams.has("thumb") ? 400 : 1600;
    const bytesIn = cloud
      ? (
          await (
            await database()
          ).execute({ sql: "SELECT image FROM photos WHERE id=?", args: [id] })
        ).rows[0]?.image
      : await readFile("data/" + id + ".webp");
    if (!bytesIn) return new Response(null, { status: 404 });
    const photo = sharp(Buffer.from(bytesIn as ArrayBuffer)).resize({
      width: w,
      withoutEnlargement: true,
    });
    if (
      process.env.NODE_ENV === "production" &&
      process.env.PUBLISH_IMAGES !== "1"
    )
      photo.blur(22);
    const bytes = await photo.webp({ quality: 88 }).toBuffer();
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private,max-age=3600",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
