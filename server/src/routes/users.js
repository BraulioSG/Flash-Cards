const express = require("express");
const router = express.Router();
const { getUser } = require("../db/user");

router.get("/:id", (req, res) => {
  const { id } = req.params;

  res.send(`User ${id}`);
});

module.exports = router;