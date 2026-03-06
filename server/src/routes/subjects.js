const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("node:fs")

// Configure Disk Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = './uploads';
    // Ensure the directory exists
    if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Save with a unique timestamp to avoid name collisions
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

const { getEmbedding, deleteEmbedding, updateEmbedding } = require("../vectorDb")
const { cosineSimilarity, generateEmbedding, createVectorStore, uploadFileToVectorStore, waitForVectorStoreFile, generateFlashcardsFromVectorStore } = require("../ai")
const { getUserSubjects, createSubject, getSubject, updateSubject, isSubjectOwner } = require("../db/subject");
const { createItem, getSubjectItems, updateItem, deleteItem, checkItemAnswer } = require("../db/item");
const { preprocessText } = require("../utils/text");

async function validateSubjectOwner(req, res) {
  const { subjectId } = req.params || req.body;
  const { id } = req.user;

  try {
    return await isSubjectOwner(id, subjectId);
  } catch (error) {
    res.status(401).send({ error: "Unauthorized" })
  }
}

router.get("/", async (req, res) => {
  const { id } = req.user;

  try {
    const subjects = await getUserSubjects(id);
    res.json({ subjects });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }

});


router.post("/new", async (req, res) => {
  const { id } = req.user;
  const { title, description } = req.body;

  try {
    const subject = await createSubject(id, title, description);
    res.json({ subject });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:subjectId", async (req, res) => {
  validateSubjectOwner(req, res);

  const { subjectId } = req.params;
  const { id } = req.user;


  try {
    const subject = await getSubject(subjectId, id);
    res.json({ subject });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:subjectId", async (req, res) => {
  validateSubjectOwner(req, res);

  const { subjectId } = req.params;
  const { id } = req.user;

  try {
    const subject = await updateSubject(id, subjectId, req.body);
    res.json({ subject });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:subjectId/upload", upload.single("file"), async (req, res) => {
  try {
    validateSubjectOwner(req, res);

    const { subjectId } = req.params;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // 1. Ensure vector store exists for this subject
    let { vector_store_id } = await getSubject(subjectId, req.user.id);
    if (!vector_store_id) {
      const { id } = await createVectorStore(subjectId);
      vector_store_id = id;
      await updateSubject(req.user.id, subjectId, { vector_store_id });
    }

    // 2. Upload file to vector store and wait for indexing
    const uploaded = await uploadFileToVectorStore(vector_store_id, file);
    await waitForVectorStoreFile(vector_store_id, uploaded.id);

    // 3. Generate flashcards via AI retrieval
    const flashcards = await generateFlashcardsFromVectorStore(vector_store_id);

    // 4. Save each flashcard item & upload its embedding
    const savedItems = [];
    for (const card of flashcards) {
      try {
        const item = await createItem(subjectId, {
          question: card.question,
          answer: card.answer,
          type: card.type ?? "open"
        });
        savedItems.push(item);

        // Generate and store embedding for the answer
        try {
          const embedding = await generateEmbedding(preprocessText(item.answer));
          await require("../vectorDb").uploadEmbedding(item.id, embedding);
        } catch (embErr) {
          console.warn("Embedding failed for item", item.id, embErr.message);
        }
      } catch (itemErr) {
        console.warn("Failed to save flashcard:", itemErr.message);
      }
    }

    const allItems = await getSubjectItems(subjectId);
    res.json({ success: true, generated: savedItems.length, items: allItems });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

router.get("/:subjectId/items", async (req, res) => {
  validateSubjectOwner(req, res);

  const { subjectId } = req.params;

  try {
    const items = await getSubjectItems(subjectId);
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:subjectId/items", async (req, res) => {
  validateSubjectOwner(req, res);

  const { subjectId } = req.params;
  const item = req.body;

  try {
    const { id } = await createItem(subjectId, item);
    const items = await getSubjectItems(subjectId);
    const { type, answer } = item;
    if (type === "open") {
      try {
        const embedding = generateEmbedding(answer);
        await uploadEmbedding(id, embedding);
      }
      catch (error) {
        console.log(error);
      }
    }
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:subjectId/items/:itemId", async (req, res) => {
  validateSubjectOwner(req, res);

  const { subjectId, itemId } = req.params;
  const itemProperties = req.body;

  try {
    const { type, answer } = await updateItem(subjectId, itemId, itemProperties);
    if (type === "open") {
      try {
        const embedding = generateEmbedding(answer)
        await updateEmbedding(itemId.answer);
      } catch (error) {
        console.log(error);
      }
    }
    const items = await getSubjectItems(subjectId);
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:subjectId/items/:itemId", async (req, res) => {
  validateSubjectOwner(req, res);

  const { subjectId, itemId } = req.params;
  const { id } = req.user;

  try {
    await deleteItem(subjectId, itemId);
    const items = await getSubjectItems(id, subjectId);
    await deleteEmbedding(itemId)
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/:subjectId/items/:itemId/check", async (req, res) => {
  validateSubjectOwner(req, res);

  const { itemId } = req.params;
  const { answer } = req.body;

  try {
    const realAnswer = await getEmbedding(itemId);
    const userAnswer = await generateEmbedding(preprocessText(answer))
    const score = cosineSimilarity(realAnswer, userAnswer)
    res.json({ score });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;