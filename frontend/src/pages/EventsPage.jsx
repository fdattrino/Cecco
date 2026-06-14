import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { createEvent, deleteEvent, fetchEvents } from "../services/eventsApi";

const INITIAL_FORM_STATE = {
  channel: "",
  title: "",
  description: "",
  emoji: "",
  tags: ""
};
const ALL_CHANNELS_VALUE = "all";

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

function sortEventsNewestFirst(events) {
  return [...events].sort((left, right) => {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

function normalizeTags(value) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function renderTags(tags) {
  if (!tags || tags.length === 0) {
    return <span className="event-card__empty">No tags</span>;
  }

  return (
    <div className="event-card__tags" aria-label="Tags">
      {tags.map((tag) => (
        <span key={tag} className="event-card__tag">
          {tag}
        </span>
      ))}
    </div>
  );
}

function formatDayLabel(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric"
  }).format(value);
}

function groupEventsByDay(events) {
  const groupedEvents = events.reduce((days, event) => {
    const createdAt = new Date(event.createdAt);

    if (Number.isNaN(createdAt.getTime())) {
      return days;
    }

    const dayKey = [
      createdAt.getFullYear(),
      String(createdAt.getMonth() + 1).padStart(2, "0"),
      String(createdAt.getDate()).padStart(2, "0")
    ].join("-");

    const currentDay = days.get(dayKey);

    if (currentDay) {
      currentDay.total += 1;
      return days;
    }

    days.set(dayKey, {
      dayKey,
      dayLabel: formatDayLabel(createdAt),
      total: 1
    });

    return days;
  }, new Map());

  return Array.from(groupedEvents.values()).sort((left, right) => {
    return left.dayKey.localeCompare(right.dayKey);
  });
}

function isSameLocalDay(leftDate, rightDate) {
  return (
    leftDate.getFullYear() === rightDate.getFullYear() &&
    leftDate.getMonth() === rightDate.getMonth() &&
    leftDate.getDate() === rightDate.getDate()
  );
}

function matchesSearch(event, searchTerm) {
  if (!searchTerm) {
    return true;
  }

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (!normalizedSearchTerm) {
    return true;
  }

  const searchableValues = [
    event.title,
    event.description,
    Array.isArray(event.tags) ? event.tags.join(" ") : ""
  ];

  return searchableValues.some((value) => {
    return typeof value === "string" && value.toLowerCase().includes(normalizedSearchTerm);
  });
}

function EventsPage() {
  const POLLING_INTERVAL_MS = 5000;
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedChannel, setSelectedChannel] = useState(ALL_CHANNELS_VALUE);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadEvents(showLoadingState = true) {
      try {
        if (showLoadingState) {
          setLoading(true);
        }

        setError("");

        const responseEvents = await fetchEvents();

        if (!isActive) {
          return;
        }

        setEvents(sortEventsNewestFirst(responseEvents));
      } catch (loadError) {
        if (!isActive) {
          return;
        }

        setError(loadError.message || "Unable to load events.");
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadEvents();
    const pollingIntervalId = window.setInterval(() => {
      loadEvents(false);
    }, POLLING_INTERVAL_MS);

    return () => {
      isActive = false;
      window.clearInterval(pollingIntervalId);
    };
  }, []);

  async function refreshEvents() {
    const responseEvents = await fetchEvents();
    setEvents(sortEventsNewestFirst(responseEvents));
  }

  const channelOptions = Array.from(
    new Set(
      events
        .map((event) => event.channel)
        .filter((channel) => typeof channel === "string" && channel.trim() !== "")
    )
  ).sort((left, right) => left.localeCompare(right));

  const visibleEvents = events.filter((event) => {
    const matchesChannel =
      selectedChannel === ALL_CHANNELS_VALUE || event.channel === selectedChannel;

    return matchesChannel && matchesSearch(event, searchTerm);
  });
  const activityChartData = groupEventsByDay(events);
  const today = new Date();
  const eventsToday = events.filter((event) => {
    const createdAt = new Date(event.createdAt);

    return !Number.isNaN(createdAt.getTime()) && isSameLocalDay(createdAt, today);
  }).length;
  const activeChannels = channelOptions.length;
  const latestEventTitle = events[0]?.title?.trim() || "No events yet";

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentFormData) => ({
      ...currentFormData,
      [name]: value
    }));

    if (formError) {
      setFormError("");
    }

    if (successMessage) {
      setSuccessMessage("");
    }
  }

  async function handleDelete(eventToDelete) {
    const shouldDelete = window.confirm(
      `Delete "${eventToDelete.title}" from ${eventToDelete.channel}?`
    );

    if (!shouldDelete) {
      return;
    }

    setDeletingEventId(eventToDelete.id);
    setDeleteError("");
    setSuccessMessage("");

    try {
      await deleteEvent(eventToDelete.id);
      await refreshEvents();
    } catch (removeError) {
      setDeleteError(removeError.message || "Unable to delete the event.");
    } finally {
      setDeletingEventId("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError("");
    setSuccessMessage("");

    const payload = {
      channel: formData.channel,
      title: formData.title
    };

    if (formData.description.trim() !== "") {
      payload.description = formData.description;
    }

    if (formData.emoji.trim() !== "") {
      payload.emoji = formData.emoji;
    }

    const tags = normalizeTags(formData.tags);

    if (tags.length > 0) {
      payload.tags = tags;
    }

    try {
      await createEvent(payload);
      await refreshEvents();
      setFormData(INITIAL_FORM_STATE);
      setSuccessMessage("Event created successfully.");
    } catch (submitError) {
      setFormError(submitError.message || "Unable to create the event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="hero__eyebrow">Events Dashboard</p>
        <h1 className="hero__title">Recent activity</h1>
        <p className="hero__copy">
          Create events and browse the latest activity from the backend API.
        </p>
      </section>

      <section className="composer-card">
        <div className="composer-card__header">
          <div>
            <p className="composer-card__eyebrow">New event</p>
            <h2 className="composer-card__title">Create an event</h2>
          </div>
          <p className="composer-card__hint">
            Required fields are marked. Tags should be comma separated.
          </p>
        </div>

        <form className="event-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span className="form-field__label">
              Channel <span className="form-field__required">*</span>
            </span>
            <input
              className="form-field__input"
              name="channel"
              type="text"
              value={formData.channel}
              onChange={handleChange}
              required
              placeholder="engineering"
            />
          </label>

          <label className="form-field">
            <span className="form-field__label">
              Title <span className="form-field__required">*</span>
            </span>
            <input
              className="form-field__input"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Deployment finished"
            />
          </label>

          <label className="form-field form-field--full">
            <span className="form-field__label">Description</span>
            <textarea
              className="form-field__input form-field__input--textarea"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Optional context for the event"
            />
          </label>

          <label className="form-field">
            <span className="form-field__label">Emoji</span>
            <input
              className="form-field__input"
              name="emoji"
              type="text"
              value={formData.emoji}
              onChange={handleChange}
              placeholder="🚀"
            />
          </label>

          <label className="form-field">
            <span className="form-field__label">Tags</span>
            <input
              className="form-field__input"
              name="tags"
              type="text"
              value={formData.tags}
              onChange={handleChange}
              placeholder="release, production, backend"
            />
          </label>

          <div className="event-form__footer">
            <div className="event-form__messages" aria-live="polite">
              {successMessage ? (
                <p className="form-message form-message--success">{successMessage}</p>
              ) : null}
              {formError ? (
                <p className="form-message form-message--error">{formError}</p>
              ) : null}
            </div>

            <button className="event-form__submit" type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create event"}
            </button>
          </div>
        </form>
      </section>

      {loading ? (
        <section className="status-panel" aria-live="polite">
          <p className="status-panel__title">Loading events...</p>
          <p className="status-panel__copy">
            Fetching the latest data from <code>http://localhost:3001/api/events</code>.
          </p>
        </section>
      ) : null}

      {!loading && error ? (
        <section className="status-panel status-panel--error" aria-live="assertive">
          <p className="status-panel__title">Could not load events</p>
          <p className="status-panel__copy">{error}</p>
        </section>
      ) : null}

      {!loading && !error ? (
        <section className="events-section">
          <div className="events-section__header">
            <h2>Events</h2>
            <p>{visibleEvents.length} visible</p>
          </div>

          <div className="kpi-grid" aria-label="Events summary">
            <article className="kpi-card">
              <p className="kpi-card__label">Total events</p>
              <p className="kpi-card__value">{events.length}</p>
            </article>

            <article className="kpi-card">
              <p className="kpi-card__label">Events today</p>
              <p className="kpi-card__value">{eventsToday}</p>
            </article>

            <article className="kpi-card">
              <p className="kpi-card__label">Active channels</p>
              <p className="kpi-card__value">{activeChannels}</p>
            </article>

            <article className="kpi-card">
              <p className="kpi-card__label">Latest event title</p>
              <p className="kpi-card__value kpi-card__value--title">{latestEventTitle}</p>
            </article>
          </div>

          <div className="events-overview">
            <div className="events-filters">
              <label className="form-field">
                <span className="form-field__label">Search</span>
                <input
                  className="form-field__input"
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search title, description, or tags"
                />
              </label>

              <label className="form-field">
                <span className="form-field__label">Channel</span>
                <select
                  className="form-field__input"
                  value={selectedChannel}
                  onChange={(event) => setSelectedChannel(event.target.value)}
                >
                  <option value={ALL_CHANNELS_VALUE}>All channels</option>
                  {channelOptions.map((channel) => (
                    <option key={channel} value={channel}>
                      {channel}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <section className="activity-card" aria-labelledby="activity-chart-title">
              <div className="activity-card__header">
                <div>
                  <p className="activity-card__eyebrow">Activity</p>
                  <h3 id="activity-chart-title" className="activity-card__title">
                    Events per day
                  </h3>
                </div>
                <p className="activity-card__meta">{events.length} total events</p>
              </div>

              {activityChartData.length === 0 ? (
                <p className="activity-card__empty">Event activity will appear here once dates are available.</p>
              ) : (
                <div className="activity-card__chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activityChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <CartesianGrid stroke="rgba(23, 32, 51, 0.08)" vertical={false} />
                      <XAxis
                        dataKey="dayLabel"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#6f7a8d", fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#6f7a8d", fontSize: 12 }}
                      />
                      <Tooltip
                        cursor={{ fill: "rgba(201, 122, 54, 0.08)" }}
                        contentStyle={{
                          border: "1px solid rgba(23, 32, 51, 0.08)",
                          borderRadius: "16px",
                          boxShadow: "0 16px 36px rgba(33, 41, 58, 0.12)"
                        }}
                      />
                      <Bar
                        dataKey="total"
                        name="Events"
                        fill="#c97a36"
                        radius={[10, 10, 4, 4]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {deleteError ? (
            <section className="status-panel status-panel--error status-panel--compact" aria-live="assertive">
              <p className="status-panel__title">Could not delete event</p>
              <p className="status-panel__copy">{deleteError}</p>
            </section>
          ) : null}

          {events.length === 0 ? (
            <section className="status-panel" aria-live="polite">
              <p className="status-panel__title">No events yet</p>
              <p className="status-panel__copy">
                The API returned an empty events list.
              </p>
            </section>
          ) : visibleEvents.length === 0 ? (
            <section className="status-panel" aria-live="polite">
              <p className="status-panel__title">No matching events</p>
              <p className="status-panel__copy">
                Try a different search term or switch the channel filter back to All channels.
              </p>
            </section>
          ) : (
            <div className="events-grid">
              {visibleEvents.map((event) => (
                <article key={event.id} className="event-card">
                  <div className="event-card__header">
                    <div>
                      <p className="event-card__channel">{event.channel}</p>
                      <h3 className="event-card__title">{event.title}</h3>
                    </div>
                    <div className="event-card__header-actions">
                      <button
                        className="event-card__delete"
                        type="button"
                        onClick={() => handleDelete(event)}
                        disabled={deletingEventId === event.id}
                      >
                        {deletingEventId === event.id ? "Deleting..." : "Delete"}
                      </button>
                      <div className="event-card__emoji" aria-label="Event emoji">
                        {event.emoji || "•"}
                      </div>
                    </div>
                  </div>

                  <dl className="event-card__details">
                    <div>
                      <dt>Description</dt>
                      <dd>{event.description || <span className="event-card__empty">No description</span>}</dd>
                    </div>
                    <div>
                      <dt>Created</dt>
                      <dd>{formatDate(event.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>Tags</dt>
                      <dd>{renderTags(event.tags)}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}

export default EventsPage;
