// Re-exporta la función correcta del controlador para mantener consistencia
const { registerSoapRoutes } = require('./soap.controller');

module.exports = { registerSoapRoutes };