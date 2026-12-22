import Image from "next/image";

export function Wordmark({ dark = false, className = "" }) {
  return (
    <Image
      src={`/brand/logo-wordmark${dark ? "-dark" : ""}.svg`}
      alt="La Passe"
      width={259}
      height={64}
      unoptimized
      loading="eager"
      className={className}
    />
  );
}
