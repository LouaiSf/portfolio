import type { Metadata, Viewport } from "next";
import { display, text } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Louai Soufi, AI engineer",
  description: "Explore a small 3D city built from the work of Louai Soufi: AI systems, apps, internships and datathon wins.",
};
export const viewport: Viewport = { themeColor: "#ffd3a0" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
