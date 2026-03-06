const router = require("express").Router();
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");
const jwt = require("jsonwebtoken");
const subjectsRouter = require("./routes/subjects");


function validateToken(req, res, next) {
  const { access_token } = req.cookies;
  if (!access_token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const data = jwt.verify(access_token, process.env.JWT_SECRET);
    req.user = data;

  } catch (error) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}



router.use("/auth", authRouter);
router.use("/users", validateToken, usersRouter);
router.use("/subject", validateToken, subjectsRouter);

module.exports = router;
