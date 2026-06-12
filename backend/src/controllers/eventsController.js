const {
  getAllEvents,
  createEvent
} = require("../services/eventsService");

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function validateEventPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return "Request body must be a JSON object.";
  }

  if (!isNonEmptyString(payload.channel)) {
    return "Field 'channel' is required and must be a non-empty string.";
  }

  if (!isNonEmptyString(payload.title)) {
    return "Field 'title' is required and must be a non-empty string.";
  }

  if (
    payload.description !== undefined &&
    typeof payload.description !== "string"
  ) {
    return "Field 'description' must be a string when provided.";
  }

  if (payload.emoji !== undefined && typeof payload.emoji !== "string") {
    return "Field 'emoji' must be a string when provided.";
  }

  if (payload.tags !== undefined) {
    if (!Array.isArray(payload.tags)) {
      return "Field 'tags' must be an array of strings when provided.";
    }

    const hasInvalidTag = payload.tags.some((tag) => typeof tag !== "string");

    if (hasInvalidTag) {
      return "Field 'tags' must contain only strings.";
    }
  }

  return null;
}

function listEvents(req, res) {
  res.status(200).json({
    events: getAllEvents()
  });
}

function addEvent(req, res, next) {
  const payload = req.body;
  const validationError = validateEventPayload(payload);

  if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    return next(error);
  }

  const event = createEvent({
    channel: payload.channel.trim(),
    title: payload.title.trim(),
    description: payload.description,
    emoji: payload.emoji,
    tags: payload.tags
  });

  return res.status(201).json({
    event
  });
}

module.exports = {
  listEvents,
  addEvent
};
