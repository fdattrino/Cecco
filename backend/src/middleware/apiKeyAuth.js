const env = require("../config/env");

function apiKeyAuth(req, res, next) {
  const requestApiKey = req.header("x-api-key");

  if (!requestApiKey) {
    return res.status(401).json({
      error: "Missing API key."
    });
  }

  if (!env.apiKey || requestApiKey !== env.apiKey) {
    return res.status(401).json({
      error: "Invalid API key."
    });
  }

  return next();
}

module.exports = apiKeyAuth;
