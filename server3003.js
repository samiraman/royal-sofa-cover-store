
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3003;

// Public folder se website aur pictures load hongi
app.use(express.static(path.join(__dirname, "public")));

// Website open karne ke liye
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Server start
app.listen(PORT, () => {
    console.log(`Website running at http://localhost:${PORT}`);
});
