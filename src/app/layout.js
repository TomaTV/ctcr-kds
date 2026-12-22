import { Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "La Passe : toute la table, en même temps",
  description:
    "La Passe synchronise la salle et la cuisine : chaque plat s'affiche avec son heure de lancement pour servir toute la table ensemble.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${onest.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
