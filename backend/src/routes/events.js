const express = require("express");
const apiKeyAuth = require("../middleware/apiKeyAuth");

const {
  listEvents,
  addEvent,
  removeEvent
} = require("../controllers/eventsController");

const router = express.Router();

router.get("/api/events", listEvents);
router.post("/api/events", apiKeyAuth, addEvent);
router.delete("/api/events/:id", apiKeyAuth, removeEvent);

module.exports = router;
