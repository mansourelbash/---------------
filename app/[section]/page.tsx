import Site from "../site";
import { config } from "@/lib/db";
import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";
const pages: Record<string, string[]> = {
  design: [
    "صمّم شاهدك",
    "اختر شكل الشاهد والخامة والمقاسات وعاين النقش العربي قبل الطلب.",
  ],
  gallery: [
    "معرض الأعمال",
    "نماذج من أعمال الحفر والزخرفة وبناء وتلبيس القبور في الأردن.",
  ],
  calc: [
    "حاسبة الأسعار",
    "تقدير أسعار الشواهد والبناء والترميم مع رسوم التوصيل حسب المحافظة.",
  ],
  build: [
    "بناء وترميم القبور",
    "طلب بناء قبر أو ترميمه وتحديد مقاساته وخامته وموقع المقبرة.",
  ],
  privacy: [
    "سياسة الخصوصية",
    "معلومات حفظ طلبات العملاء وحذفها والتواصل عبر واتساب.",
  ],
  admin: ["الإدارة", "إدارة الطلبات والخدمات"],
};
type Props = { params: Promise<{ section: string }> };
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  if (!Object.hasOwn(pages, section)) notFound();
  return {
    title: (await config()).name + " | " + pages[section][0],
    description: pages[section][1],
    robots: { index: section !== "admin" },
  };
}
export default async function Page({ params }: Props) {
  const { section } = await params;
  if (!Object.hasOwn(pages, section)) notFound();
  return (
    <Site c={await config()} start={section === "build" ? "order/1" : section} />
  );
}
