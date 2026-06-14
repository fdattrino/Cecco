const EVENTS_API_URL = import.meta.env.VITE_EVENTS_API_URL || "http://localhost:3001/api/events";
const EVENTS_API_KEY = import.meta.env.VITE_API_KEY || "";

export async function fetchEvents() {
  const response = await fetch(EVENTS_API_URL);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}.`);
  }

  const payload = await response.json();

  if (!payload || !Array.isArray(payload.events)) {
    throw new Error("The API response did not include an events array.");
  }

  return payload.events;
}

export async function createEvent(eventInput) {
  if (!EVENTS_API_KEY) {
    throw new Error("Missing VITE_API_KEY. Set it in the frontend environment before creating events.");
  }

  const response = await fetch(EVENTS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": EVENTS_API_KEY
    },
    body: JSON.stringify(eventInput)
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      payload && typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}.`;

    throw new Error(errorMessage);
  }

  if (!payload || typeof payload !== "object" || !payload.event) {
    throw new Error("The API response did not include an event object.");
  }

  return payload.event;
}

export async function deleteEvent(eventId) {
  if (!EVENTS_API_KEY) {
    throw new Error("Missing VITE_API_KEY. Set it in the frontend environment before deleting events.");
  }

  const response = await fetch(`${EVENTS_API_URL}/${eventId}`, {
    method: "DELETE",
    headers: {
      "x-api-key": EVENTS_API_KEY
    }
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errorMessage =
      payload && typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}.`;

    throw new Error(errorMessage);
  }

  return payload;
}
