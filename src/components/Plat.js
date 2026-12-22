import { IconBan } from "@/components/icons";

export const prix = (centimes) =>
  (centimes / 100).toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR",
  });

export function TuilePlat({ plat, quantite, onAjouter, onRetirer }) {
  const rupture = plat.stock === 0;
  const epuise = rupture || (plat.stock !== null && quantite >= plat.stock);
  return (
    <div
      className={`flex overflow-hidden rounded-md border-2 ${
        quantite > 0 ? "border-orange bg-white" : "border-brume bg-white"
      } ${rupture ? "border-dashed bg-transparent" : ""}`}
    >
      <button
        type="button"
        onClick={onAjouter}
        disabled={epuise}
        className="flex min-h-24 flex-1 flex-col justify-between gap-2 p-3 text-left"
      >
        <span
          className={`text-lg leading-tight font-bold ${rupture ? "line-through" : ""}`}
        >
          {plat.nom}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 text-sm text-ardoise">
          {rupture ? (
            <span className="flex items-center gap-1 font-bold text-encre">
              <IconBan className="size-4" />
              En rupture
            </span>
          ) : (
            <>
              <span>{prix(plat.prix)}</span>
              <span>{plat.prep} min</span>
              {plat.stock !== null && plat.stock <= 5 && (
                <span className="font-bold text-encre">
                  plus que {plat.stock}
                </span>
              )}
            </>
          )}
        </span>
      </button>
      {quantite > 0 && (
        <div className="flex w-14 flex-col border-l-2 border-orange">
          <span className="flex flex-1 items-center justify-center bg-orange text-2xl font-bold text-encre tabular-nums">
            {quantite}
          </span>
          <button
            type="button"
            onClick={onRetirer}
            aria-label={`Retirer un ${plat.nom}`}
            className="min-h-11 text-2xl font-bold"
          >
            −
          </button>
        </div>
      )}
    </div>
  );
}
