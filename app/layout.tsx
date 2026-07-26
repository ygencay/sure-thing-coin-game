import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sure Thing? — $50K or the Million-Dollar Toss",
  description: "Take a guaranteed $50,000 or test your luck for $1 million with up to 10 coin tosses.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
