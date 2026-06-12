const express = require("express");
const cors = require("cors");

const env = require("./config/env");
const healthRouter = require("./routes/health");
const eventsRouter = require("./routes/events");
const {
  notFoundHandler,
  errorHandler
} = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: env.corsOrigin
  })
);
app.use(express.json());

app.use(healthRouter);
app.use(eventsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`Backend server listening on port ${env.port}`);
  });
}

module.exports = app;
