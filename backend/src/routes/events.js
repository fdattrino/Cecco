const express = require("express");
const apiKeyAuth = require("../middleware/apiKeyAuth");

const {
  listEvents,
  addEvent
} = require("../controllers/eventsController");

const router = express.Router();

router.get("/api/events", listEvents);
router.post("/api/events", apiKeyAuth, addEvent);

module.exports = router;
