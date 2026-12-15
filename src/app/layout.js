import { Archivo, Fraunces, Jua } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const jua = Jua({
  variable: "--font-jua",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata = {
  title: "La Passe — L'écran de cuisine synchronisé avec la salle",
  description:
    "La Passe synchronise la salle et la cuisine : chaque plat s'affiche avec son heure de lancement pour servir toute la table ensemble.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${fraunces.variable} ${jua.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
