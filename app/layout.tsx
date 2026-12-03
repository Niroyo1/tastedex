import { Rajdhani } from "next/font/google";
import "./globals.css";
import AppLayout from "@/components/layout/app-layout";

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rajdhani",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={rajdhani.variable}>
      <body className="font-sans antialiased">
        <AppLayout>
          {children}
        </AppLayout>
      </body>
    </html>
  );
}