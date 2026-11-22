export type Vec2 = readonly [number, number];
export type DocType = {
    id: string;
    vector: Vec2;
}

export const query: Vec2 = [1, 0];

export const documents: DocType[] = [
    { id: 'A', vector: [3, 0] },
    { id: 'B', vector: [0.8, 0.6] },
    { id: 'C', vector: [1, 1] }
]

export function euclidean(a: readonly number[], b: readonly number[]) {
    if (a.length !== b.length) {
        throw new Error("Dimension mismatch");
    }

    const input = a.map((x, i) => x - b[i]);

    return Math.hypot(...input);
}
