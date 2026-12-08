import atlas from "@docvia/cli/templates/layouts/atlas/meta.json";

/** Templates docvia.dev can preview: their meta.json, safe to load on the server. */
export const catalog = [atlas] as const;

export const findTemplate = (id: string) => catalog.find((t) => t.id === id);
