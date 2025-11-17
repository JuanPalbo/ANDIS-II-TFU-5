const http = require('http');

// Base URL (default goes through Nginx on port 80)
const TEST_URL = process.env.TEST_URL || 'http://localhost';
const SOAP_ENDPOINT = '/soap/orders';

function parseHostPort(url) {
  try {
    const u = new URL(url);
    return { hostname: u.hostname, port: u.port ? Number(u.port) : (u.protocol === 'https:' ? 443 : 80) };
  } catch {
    return { hostname: 'localhost', port: 80 };
  }
}

function testSOAP() {
  console.log('Testing SOAP Service (base=' + TEST_URL + ')\n');
  console.log('1. Testing Health Check...');
  http.get(`${TEST_URL}/soap/healthz`, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      if (res.statusCode !== 200) {
        console.log('   ❌ Health status code:', res.statusCode);
        process.exit(1);
        return;
      }
      try {
        const json = JSON.parse(data);
        console.log('   Health OK:', json);
      } catch (e) {
        console.log('   ❌ Health parse error:', e.message);
        process.exit(1);
        return;
      }
      testWSDL();
    });
  }).on('error', (err) => {
    console.log('   Health FAILED:', err.message);
    process.exit(1);
  });
}

function testWSDL() {
  console.log('2. Testing WSDL...');
  http.get(`${TEST_URL}${SOAP_ENDPOINT}?wsdl`, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      if (res.statusCode !== 200) {
        console.log('   ❌ WSDL status:', res.statusCode);
        process.exit(1);
        return;
      }
      if (/\bdefinitions\b/.test(data) && /OrderService/.test(data)) {
        console.log('   WSDL OK');
        testListOrders();
      } else {
        console.log('   WSDL CONTENT UNEXPECTED');
        console.log(data.substring(0,200));
        process.exit(1);
      }
    });
  }).on('error', (err) => {
    console.log('   WSDL FAILED:', err.message);
    process.exit(1);
  });
}

function testListOrders() {
  console.log('3. Testing listOrders SOAP...');
  const soapRequest = `<?xml version="1.0" encoding="UTF-8"?>\n<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/">\n  <soapenv:Body>\n    <listOrders/>\n  </soapenv:Body>\n</soapenv:Envelope>`;
  const { hostname, port } = parseHostPort(TEST_URL);
  const options = {
    hostname,
    port,
    path: SOAP_ENDPOINT,
    method: 'POST',
    headers: {
      'Content-Type': 'text/xml',
      'Content-Length': Buffer.byteLength(soapRequest),
      'SOAPAction': 'urn:OrderService#listOrders'
    }
  };
  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('   SOAP HTTP Status:', res.statusCode);
      if (!data.includes('soap:Envelope')) {
        console.log('   MISSING soap:Envelope');
        process.exit(1);
        return;
      }
      if (!data.includes('listOrdersResponse')) {
        console.log('   MISSING listOrdersResponse');
        console.log(data.substring(0,200));
        process.exit(1);
        return;
      }
      console.log('   SOAP Structure OK');
      if (res.statusCode === 200) {
        console.log('\nSOAP SERVICE IS WORKING');
        console.log('Health: OK');
        console.log('WSDL: OK');
        console.log('listOrders: OK');
        console.log('\nRun with:');
        console.log('curl -X POST ' + TEST_URL + SOAP_ENDPOINT + ' \\');
        console.log('  -H "Content-Type: text/xml" \\');
        console.log("  -d '<?xml version=\"1.0\"?><soapenv:Envelope xmlns:soapenv=\"http://schemas.xmlsoap.org/soap/envelope/\"><soapenv:Body><listOrders/></soapenv:Body></soapenv:Envelope>'");
        process.exit(0);
      } else {
        console.log('   HTTP status indicates failure');
        process.exit(1);
      }
    });
  });
  req.on('error', (err) => {
    console.log('   SOAP Request FAILED:', err.message);
    process.exit(1);
  });
  req.write(soapRequest);
  req.end();
}

testSOAP();