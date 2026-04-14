const express    = require("express");
const dotenv     = require("dotenv");
const cors       = require("cors");
const connectDB  = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/api/auth",          require("./routes/auth"));
app.use("/api/zones",         require("./routes/zones"));
app.use("/api/alerts",        require("./routes/alerts"));
app.use("/api/incidents",     require("./routes/incidents"));
app.use("/api/notifications", require("./routes/notifications"));

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));