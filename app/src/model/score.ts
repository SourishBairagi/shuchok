// Runs the exported Random Forest on the phone. Nothing is sent anywhere.
export type Tree = { f: number[]; t: number[]; l: number[]; r: number[]; p: number[] };
export type Model = {
  version: string;
  features: string[];
  cuts: { moderate: number; high: number };
  trees: Tree[];
};
export type Band = 'low' | 'moderate' | 'high';

/** Average probability over all trees. `x` must follow the order of `model.features`. */
export function score(model: Model, x: number[]): number {
  if (x.length !== model.features.length || !x.every(Number.isFinite)) {
    throw new Error('Every question must be answered before scoring');
  }
  let sum = 0;
  for (const tree of model.trees) {
    let node = 0;
    while (tree.l[node] !== -1) {
      node = x[tree.f[node]] <= tree.t[node] ? tree.l[node] : tree.r[node];
    }
    sum += tree.p[node];
  }
  return sum / model.trees.length;
}

export function band(model: Model, s: number): Band {
  if (s < model.cuts.moderate) return 'low';
  return s <= model.cuts.high ? 'moderate' : 'high';
}
