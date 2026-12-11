export const GENRES = [
  { value: "action", label: "Action" },
  { value: "puzzle", label: "Puzzle" },
  { value: "rpg", label: "RPG" },
  { value: "strategy", label: "Strategy" },
  { value: "sports", label: "Sports" },
  { value: "other", label: "Other" },
];

export const genreLabel = (value) => GENRES.find((g) => g.value === value)?.label ?? value;

export const formatDate = (iso) => new Date(iso).toLocaleDateString();

// read ?page=2 from the URL (always a number >= 1)
export const getPage = (searchParams, name = "page") =>
  Math.max(1, parseInt(searchParams.get(name), 10) || 1);

// change some query params and keep the others. Empty value removes the param.
export function updateParams(setSearchParams, changes) {
  setSearchParams((previous) => {
    const next = new URLSearchParams(previous);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    return next;
  });
}
