const express = require("express");
const logger = require("morgan");
const cors = require("cors");
const cookieParser = require("cookie-parser");

require("dotenv").config();

const router = require("./router");

const app = express();
const port = 3000;

const corsOptions = {
  origin: 'http://localhost:5173', // Allow only this domain
  methods: 'GET,POST,PUT,DELETE', // Allow only specific HTTP methods
  allowedHeaders: 'Content-Type,Authorization', // Allow specific headers
  credentials: true, //Allow credentials
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(logger("common"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

app.listen(port, () => {
  console.log(`Api Listeningn at http://localhost:${port}`);
});