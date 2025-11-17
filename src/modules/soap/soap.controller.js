const fs = require('fs');
const path = require('path');
const express = require('express');
const xml2js = require('xml2js');
const soapService = require('./soap.service');

function registerSoapRoutes(app) {
  // Middleware para recibir texto XML
  app.use('/soap', express.text({ type: ['text/xml', 'application/soap+xml'] }));

  // Servir WSDL estático
  const wsdlPath = path.join(__dirname, 'orders.wsdl');
  app.get('/soap/orders', (req, res) => {
    if (req.query.wsdl !== undefined) {
      res.type('application/xml');
      res.send(fs.readFileSync(wsdlPath, 'utf8'));
    } else {
      res.status(400).send('Agregar ?wsdl para obtener la definición');
    }
  });

  // Procesar llamadas SOAP (un único endpoint)
  app.post('/soap/orders', async (req, res) => {
    const xml = req.body || '';
    try {
      const parsed = await xml2js.parseStringPromise(xml, { explicitArray: false });
      const body = parsed['soapenv:Envelope']?.['soapenv:Body'] || parsed['Envelope']?.['Body'];
      if (!body) throw new Error('SOAP Body ausente');

      // Determinar operación (primer key)
      const operationName = Object.keys(body)[0];
      const args = body[operationName];

      let result;
      switch (operationName) {
        case 'createOrder':
          result = await soapService.createOrder(args);
          break;
        case 'getOrder':
          result = await soapService.getOrder(args);
          break;
        case 'getOrdersByCustomer':
          result = await soapService.getOrdersByCustomer(args);
          break;
        case 'listOrders':
          result = await soapService.listOrders();
          break;
        default:
          throw new Error(`Operación desconocida: ${operationName}`);
      }

      // Construir respuesta SOAP (Evita nested envelope para casos complejos)
      const builder = new xml2js.Builder({ xmldec: { version: '1.0', encoding: 'UTF-8' }, rootName: 'soap:Envelope' });
      const envelope = {
        '$': { 'xmlns:soap': 'http://schemas.xmlsoap.org/soap/envelope/' },
        'soap:Body': {
          [`${operationName}Response`]: result
        }
      };
      const responseXml = builder.buildObject(envelope);
      res.type('text/xml').send(responseXml);
    } catch (err) {
      const fault = `<?xml version="1.0" encoding="UTF-8"?>\n<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">\n  <soap:Body>\n    <soap:Fault>\n      <faultcode>SOAP-ENV:Client</faultcode>\n      <faultstring>${err.message}</faultstring>\n    </soap:Fault>\n  </soap:Body>\n</soap:Envelope>`;
      res.status(500).type('text/xml').send(fault);
    }
  });

  console.log(' SOAP manual implementado en /soap/orders (usar ?wsdl para WSDL)');
}

module.exports = { registerSoapRoutes };