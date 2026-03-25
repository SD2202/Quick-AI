const http = require('http');

const data = JSON.stringify({
  message: "hi how are you",
  mode: "single",
  model: "auto"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/ai/route',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let responseData = '';
  res.on('data', chunk => {
    responseData += chunk;
  });
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    console.log('RESPONSE:', responseData);
  });
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();
