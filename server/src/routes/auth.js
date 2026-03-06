const router = require("express").Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const { createUser, getUser } = require("../db/user");

const SALT_ROUNDS = process.env.SALT_ROUNDS || 21;

function cookieLogIn(access_token) {
  try {
    const data = jwt.verify(access_token, process.env.JWT_SECRET);
    return data;
  } catch (error) {
    return null;
  }
}

async function validateCredentials(userOrEmail, password) {
  if (!userOrEmail || !password) {
    return false;
  }

  try {
    const user = await getUser(userOrEmail);
    if (!user) {
      return false;
    }
    return await bcrypt.compare(password, user.password);
  } catch (error) {
    return false;
  }
}

router.post("/signup", async (req, res) => {
  const { email, username, password } = req.body;
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    const data = await createUser({ email, username, password: hashedPassword });
    res.send(data);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

router.get("/login", async (req, res) => {
  const { email, password } = req.query;

  //Check if the user is logged in with a cookie
  if (!email || !password) {
    const { access_token } = req.cookies;
    if (access_token) {
      const data = await cookieLogIn(access_token);
      if (data) {
        res.send({ data });
        return;
      }
    }
    res.status(400).send({ error: "Bad Request" });
    return;
  }

  if (!await validateCredentials(email, password)) {
    res.status(401).send({ error: "Unauthorized" });
    return;
  }
  const response = await getUser(email);
  const token = jwt.sign({ id: response.id, username: response.username, email: response.email }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res
    .cookie("access_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000,
    })
    .send({ data: response });
});

module.exports = router;