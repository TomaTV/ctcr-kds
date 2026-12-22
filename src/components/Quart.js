// Le logo comme minuteur : le quart blanc est la part de temps qui reste.
// `--part` va de 0 (servi) à 1 (tout le temps devant soi) ; 0.25 = le logo.
export function Quart({ part, className = "", ref }) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`quart ${className}`}
      style={part === undefined ? undefined : { "--part": part }}
    />
  );
}
