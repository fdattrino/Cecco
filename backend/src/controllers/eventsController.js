const {
  getAllEvents,
  createEvent,
  deleteEvent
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

async function listEvents(req, res, next) {
  try {
    const events = await getAllEvents();

    return res.status(200).json({
      events
    });
  } catch (error) {
    return next(error);
  }
}

async function addEvent(req, res, next) {
  const payload = req.body;
  const validationError = validateEventPayload(payload);

  if (validationError) {
    const error = new Error(validationError);
    error.statusCode = 400;
    return next(error);
  }

  try {
    const event = await createEvent({
      channel: payload.channel.trim(),
      title: payload.title.trim(),
      description: payload.description,
      emoji: payload.emoji,
      tags: payload.tags
    });

    return res.status(201).json({
      event
    });
  } catch (error) {
    return next(error);
  }
}
async function removeEvent(req, res, next) {
  try {
    const id = Number(req.params.id);

    await deleteEvent(id);

    return res.status(204).end();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listEvents,
  addEvent,
  removeEvent
};
