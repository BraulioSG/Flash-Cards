const { QdrantClient } = require("@qdrant/js-client-rest");

const QDRANT_URL = process.env.QDRANT_URL;
const QDRANT_API_KEY = process.env.QDRANT_API_KEY;

const COLLECTION = process.env.NODE_ENV === "development" ? "test" : "prod"

const qdrant = new QdrantClient({
  url: QDRANT_URL,
  apiKey: QDRANT_API_KEY,
});


/**
 * 
 * @param {*} flashcardId 
 * @param {*} embedding 
 */
async function uploadEmbedding(flashcardId, embedding) {
  await qdrant.upsert(COLLECTION, {
    points: [
      {
        id: flashcardId,
        vector: embedding,
      }
    ]
  })
}

/**
 * 
 * @param {*} flashcardId 
 * @param {*} embedding 
 */
async function updateEmbedding(flashcardId, embedding) {
  await qdrant.upsert(COLLECTION, {
    points: [
      {
        id: flashcardId,
        vector: embedding,
      }
    ]
  });
}

/**
 * 
 * @param {*} flashcardId 
 */
async function deleteEmbedding(flashcardId) {
  await qdrant.delete(COLLECTION, {
    points: [flashcardId]
  });
}

/**
 * 
 * @param {*} flashcardId 
 * @returns 
 */
async function getEmbedding(flashcardId) {
  const points = await qdrant.retrieve(COLLECTION, {
    ids: [flashcardId],
    with_vector: true
  });
  if (points && points.length > 0) {
    return points[0].vector;
  }
  return null;
}


module.exports = {
  uploadEmbedding,
  updateEmbedding,
  deleteEmbedding,
  getEmbedding
};
