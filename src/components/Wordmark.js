import Image from "next/image";

export function Wordmark({ dark = false, className = "" }) {
  return (
    <Image
      src={dark ? "/brand/logo-wordmark-dark.svg" : "/brand/logo-wordmark.svg"}
      alt="La Passe"
      width={439}
      height={288}
      unoptimized
      loading="eager"
      className={className}
    />
  );
}
