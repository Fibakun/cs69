import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CS2 Tracker",
  description: "CS2 tracker-style site with highlight video viewer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}