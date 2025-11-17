const { createApp } = require('./app');
const { connectMongo } = require('./db/mongoose');
const config = require('./config');
const { registerSoapRoutes } = require('./modules/soap/soap.controller');

async function start() {
  try {
    await connectMongo();
    console.log('MongoDB connected');

    const app = createApp();

    // Registrar endpoints SOAP manuales
    registerSoapRoutes(app);

    app.listen(config.port, () => {
      console.log(`Monolith listening on port ${config.port}`);
      console.log('SOAP Orders service available at /soap/orders?wsdl');
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
