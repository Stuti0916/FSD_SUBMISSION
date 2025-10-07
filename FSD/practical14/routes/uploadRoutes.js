const express = require("express");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Resume upload route
router.post("/upload", upload.single("resume"), (req, res) => {
  res.json({
    message: "Resume uploaded successfully!",
    file: req.file,
  });
});

module.exports = router;
