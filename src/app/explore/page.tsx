import type { Metadata } from "next";
import Link from "next/link";
import CityApp from "@/components/CityApp";
import { display } from "../fonts";

export const metadata: Metadata = {
  title: "Explore the 3D city of Louai Soufi",
  description: "A small 3D city built from the work of Louai Soufi, with a robot guide.",
};

export default function Explore() {
  return (
    <>
      <noscript><p style={{ padding: 24 }}>This page needs JavaScript. <Link href="/">Go to the main page</Link>.</p></noscript>
      <CityApp font={display.style.fontFamily} />
    </>
  );
}
