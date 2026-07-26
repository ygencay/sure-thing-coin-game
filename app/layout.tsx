import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#d7ff43",
};

export async function generateMetadata(): Promise<Metadata> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const protocol = headerList.get("x-forwarded-proto") ?? "https";
  const origin = host ? `${protocol}://${host}` : "https://sure-thing-coin-game.trakkom-7540.chatgpt.site";
  const image = new URL("/og.png", origin).toString();

  return {
    title: "Sure Thing? — $50K or the Million-Dollar Toss",
    description: "Take a guaranteed $50,000 or test your luck for $1 million with up to 10 coin tosses.",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title: "Sure Thing?",
      description: "$50K now—or toss up to 10 coins for $1M?",
      type: "website",
      url: origin,
      images: [{ url: image, width: 1731, height: 909, alt: "Sure Thing? $50K now or $1M?" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Sure Thing?",
      description: "$50K now—or toss up to 10 coins for $1M?",
      images: [image],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
