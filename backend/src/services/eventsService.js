const supabase = require("./supabaseClient");

const EVENTS_TABLE = "events";

function toEvent(row) {
  const event = {
    id: row.id,
    channel: row.channel,
    title: row.title,
    createdAt: row.created_at
  };

  if (row.description !== null) {
    event.description = row.description;
  }

  if (row.emoji !== null) {
    event.emoji = row.emoji;
  }

  if (row.tags !== null) {
    event.tags = row.tags;
  }

  return event;
}

async function getAllEvents() {
  const { data, error } = await supabase
    .from(EVENTS_TABLE)
    .select("id, channel, title, description, emoji, tags, created_at")
    .order("id", { ascending: true });

  if (error) {
    throw error;
  }

  return data.map(toEvent);
}

async function createEvent(payload) {
  const eventToInsert = {
    channel: payload.channel,
    title: payload.title,
    description: payload.description ?? null,
    emoji: payload.emoji ?? null,
    tags: payload.tags ?? null
  };

  const { data, error } = await supabase
    .from(EVENTS_TABLE)
    .insert(eventToInsert)
    .select("id, channel, title, description, emoji, tags, created_at")
    .single();

  if (error) {
    throw error;
  }

  return toEvent(data);
}

async function deleteEvent(id) {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }
}


module.exports = {
  getAllEvents,
  createEvent,
  deleteEvent
};
