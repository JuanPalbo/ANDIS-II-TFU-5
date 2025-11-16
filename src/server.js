const { createApp } = require('./app');
const { connectMongo } = require('./db/mongoose');
const config = require('./config');

async function start() {
  try {
    await connectMongo();
    console.log('MongoDB connected');

    const app = createApp();

    app.listen(config.port, () => {
      console.log(`Monolith listening on port ${config.port}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
