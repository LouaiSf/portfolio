import Link from "next/link";
import CityApp from "@/components/CityApp";
import { display } from "./fonts";

export default function Home() {
  return (
    <>
      <noscript><p style={{ padding: 24 }}>This page needs JavaScript. <Link href="/simple">Read the simple version</Link>.</p></noscript>
      <CityApp font={display.style.fontFamily} />
    </>
  );
}
