require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const port = 3000;

app.use(express.json());

// Path to the usernames JSON file
const usernamesFile = path.join(__dirname, "usernames.json");

// Helper function to read usernames from JSON file
function readUsernames() {
  try {
    const data = fs.readFileSync(usernamesFile, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading usernames file:", error);
    return { usernames: [] };
  }
}

// Helper function to write usernames to JSON file
function writeUsernames(data) {
  try {
    fs.writeFileSync(usernamesFile, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error writing usernames file:", error);
    return false;
  }
}

// GET /usernames - Get all usernames
app.get("/usernames", (req, res) => {
  const data = readUsernames();
  res.json(data);
});

app.get("/add", (req, res) => {
  const username = req.query.u;
  const password = req.query.p;

  // read password from .env file
  const envPassword = process.env.PASS;
  console.log(envPassword);

  if (password !== envPassword) {
    return res.status(401).json({ error: "Invalid password" });
  }

  if (!username) {
    return res.status(400).json({ error: "Username is required" });
  }

  const data = readUsernames();

  // Check if username already exists
  if (data.usernames.includes(username)) {
    return res.status(409).json({ error: "Username already exists" });
  }

  data.usernames.push(username);

  if (writeUsernames(data)) {
    res.status(201).json({ message: "Username added successfully", username });
  } else {
    res.status(500).json({ error: "Failed to save username" });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
