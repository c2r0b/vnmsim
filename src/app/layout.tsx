import { Viewport, Metadata } from "next";
import Providers from "./providers";

export const viewport: Viewport = {
  themeColor: "#000000",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://app.vnmsim.c2r0b.ovh"),
  title: "VNMSim: Von Neumann machine simulator",
  description:
    "Write a few instructions and watch the CPU, memory and buses of a Von Neumann machine run them, step by step. Free and open source.",
  applicationName: "VNMSim",
  authors: [{ name: "Lorenzo Ganni", url: "https://github.com/c2r0b" }],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "VNMSim",
    url: "https://app.vnmsim.c2r0b.ovh/",
    title: "VNMSim: see how a Von Neumann machine works",
    description:
      "Write a few instructions and watch the CPU, memory and buses run them, step by step. Free and open source.",
    images: [
      {
        url: "https://vnmsim.c2r0b.ovh/og.png",
        width: 1200,
        height: 630,
        alt: "VNMSim showing a program, the memory, the registers and the buses.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VNMSim: see how a Von Neumann machine works",
    description:
      "Write a few instructions and watch the CPU, memory and buses run them, step by step.",
    images: ["https://vnmsim.c2r0b.ovh/og.png"],
  },
  manifest: "/manifest.json",
  icons: [
    "/images/icons/32x32.png",
    "/images/icons/64x64.png",
    "/images/icons/96x96.png",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
