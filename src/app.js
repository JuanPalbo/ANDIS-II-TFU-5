const express = require('express');
const routes = require('./api/routes');

function createApp() {
  const app = express();

  app.use(express.json());

  // mount API routes
  app.use('/', routes);

  // basic health check
  app.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  return app;
}

module.exports = { createApp };
