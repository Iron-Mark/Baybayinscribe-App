import { Work_Sans } from "next/font/google";
import { LandingPage } from "@/components/landing/LandingPage";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export default function Home() {
  return (
    <div className={workSans.className}>
      <LandingPage />
    </div>
  );
}
