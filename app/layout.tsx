import "@fontsource/tajawal/arabic-400.css";
import "@fontsource/tajawal/arabic-500.css";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/amiri/arabic-700.css";
import "./globals.css";
export const metadata = {
  title: "أثر | لخدمات القبور والشواهد في الأردن",
  description:
    "تصميم وحفر الشواهد وبناء وترميم القبور والتوصيل والتركيب في جميع محافظات الأردن",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
