const events = [];
let nextId = 1;

function getAllEvents() {
  return events;
}

function createEvent(payload) {
  const event = {
    id: nextId,
    channel: payload.channel,
    title: payload.title,
    createdAt: new Date().toISOString()
  };

  if (payload.description !== undefined) {
    event.description = payload.description;
  }

  if (payload.emoji !== undefined) {
    event.emoji = payload.emoji;
  }

  if (payload.tags !== undefined) {
    event.tags = payload.tags;
  }

  nextId += 1;
  events.push(event);

  return event;
}

module.exports = {
  getAllEvents,
  createEvent
};
