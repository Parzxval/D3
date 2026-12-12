export type Recipe = {
  name: string;
  inputs: Record<string, number>;
  output: string;
};

export const RECIPES: Recipe[] = [
  { name: "rope", inputs: { kelp: 2 }, output: "rope" },
  { name: "raft", inputs: { driftwood: 3, rope: 1 }, output: "raft" },
  { name: "crown", inputs: { pearl: 3, rope: 1 }, output: "crown" },
];

//game is won by making this recipe
export const CAPSTONE = "crown";
