import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import NavBar from "@/app/components/NavBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AminTAI | CRM",
  description: "AminTAI Builders & Developers | CRM",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get("theme")?.value;
  const initialThemeClass = themeCookie === "dark" ? "theme-dark" : "theme-light";
  return (
    <html lang="en" className={initialThemeClass} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NavBar />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var cls = document.documentElement.classList;
                  if (theme === 'dark') { cls.add('theme-dark'); cls.remove('theme-light'); }
                  else if (theme === 'light') { cls.add('theme-light'); cls.remove('theme-dark'); }
                  // keep cookie in sync for SSR
                  if (theme) { document.cookie = 'theme=' + theme + '; path=/; max-age=31536000'; }
                } catch (e) {}
              })();
            `,
          }}
        />
        {children}
      </body>
    </html>
  );
}
