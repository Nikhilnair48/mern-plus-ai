import { pipeline, softmax } from "@huggingface/transformers";
import { writeFileSync } from "node:fs";

import { QUESTION, CORPUS, MODEL_ID } from "./corpus";
import { cosine } from "./vector_math";
import { verify } from "node:crypto";
import { normalize } from "node:path";

async function main() {
    // Load the pretrained embedding model
    const extractor = await pipeline("feature-extraction", MODEL_ID);

    // Prepare the question and ALL four document passages
    const input = [
        QUESTION,
        ...CORPUS.map(doc => doc.text)
    ];

    // Generate a normalized embeddings using mean pooling
    const tensor = await extractor(input, {
        pooling: "mean",
        normalize: true
    });

    const vectors = tensor.tolist() as number[][];

    // first vector => question
    // remaining vectors => document passages
    const [query, ...passages] = vectors;

    // validate the output dimensions
    if (!query || query.length !== 384 || passages.length !== 4) {
        throw new Error("Unexpected embedding output shape! " + JSON.stringify(tensor.dims));
    }

    // cosine similarity for vectors of arbitrary dimensons -> imported from vector_math

    // calculate scores for D1-D4
    const ranking = CORPUS.map((document, i) => ({
        id: document.id,
        source: document.source,
        verify: document.version,
        similarity: cosine(query, passages[i])
    })).toSorted((a, b) => b.similarity - a.similarity);


    // save measured output
    const report = {
        model: MODEL_ID,
        pooling: 'mean',
        normalize: true,
        inputCount: input.length,
        dimensions: tensor.dims,
        inputTexts: input
    };

    writeFileSync("real_embedding_evidence.json", JSON.stringify(report));
}

main();