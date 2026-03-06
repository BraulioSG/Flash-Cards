const OpenAI = require("openai");
const fs = require("node:fs")
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function createVectorStore(name) {
  return await client.vectorStores.create({
    name
  });
}

async function uploadFileToVectorStore(vectorStoreId, file) {
  file = await client.files.create({
    file: fs.createReadStream(file.path),
    purpose: "assistants"
  })
  return await client.vectorStores.files.create(vectorStoreId,
    { file_id: file.id }
  )
}

/**
 * Poll until a vector store file has finished indexing.
 * @param {string} vectorStoreId
 * @param {string} fileId
 * @param {number} maxAttempts
 */
async function waitForVectorStoreFile(vectorStoreId, fileId, maxAttempts = 20) {
  let attempts = 0;
  console.log("starting attemps")
  while (attempts < maxAttempts) {
    console.log(attempts)
    const record = await client.vectorStores.files.retrieve(fileId, {
      vector_store_id: vectorStoreId
    });
    if (record.status !== "in_progress") return record;
    await new Promise(resolve => setTimeout(resolve, 2000));
    attempts++;
  }
}

/**
 * Use the OpenAI Responses API with file_search to generate 10 flashcards
 * from documents stored in a vector store.
 * @param {string} vectorStoreId
 * @returns {Array<{question: string, answer: string, type: string}>}
 */
async function generateFlashcardsFromVectorStore(vectorStoreId) {
  const prompt = `You are an expert educator. Based on the content in the provided files, 
generate exactly 10 flashcard question-answer pairs that cover the most important concepts.

Respond ONLY with a valid JSON array (no explanation, no code block markers). Format:
[
  { "question": "...", "answer": "...", "type": "open" },
  ...
]

Rules:
- type must always be "open"
- Questions should test understanding, not trivial facts
- Answers should be concise but complete (1–3 sentences)
- Cover a breadth of topics from the file
- Use the same languge as the original file`;

  const response = await client.responses.create({
    model: "gpt-4o-mini",
    tools: [
      {
        type: "file_search",
        vector_store_ids: [vectorStoreId]
      }
    ],
    input: prompt
  });

  // Extract the assistant text output
  const textOutput = response.output
    .filter(block => block.type === "message")
    .flatMap(block => block.content)
    .filter(part => part.type === "output_text")
    .map(part => part.text)
    .join("");

  // Strip possible markdown code fences
  const cleaned = textOutput.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
}

async function generateEmbedding(text) {
  const res = await client.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return res.data[0].embedding;
}

function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

module.exports = { generateEmbedding, cosineSimilarity, createVectorStore, uploadFileToVectorStore, waitForVectorStoreFile, generateFlashcardsFromVectorStore };
