export function planTable(items, now = new Date()) {
  if (items.length === 0) return { serveAt: now, items: [] };
  const longest = Math.max(...items.map((item) => item.prepMinutes));
  const serveAt = new Date(now.getTime() + longest * 60_000);
  return {
    serveAt,
    items: items.map((item) => ({
      ...item,
      startAt: new Date(serveAt.getTime() - item.prepMinutes * 60_000),
    })),
  };
}
