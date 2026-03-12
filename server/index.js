import { WebSocketServer } from 'ws';
import http from 'http';

const port = 8080;
const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');

  if (req.url === '/api/narratures') {
    res.end(JSON.stringify([{ id: 1, title: 'Disinfo Campaign Alpha', severity: 'HIGH' }]));
  } else if (req.url === '/api/bot-networks') {
    res.end(JSON.stringify([{ id: 'bot-1', origin: 'Unknown', confidence: 0.98 }]));
  } else if (req.url === '/api/cyber-signals') {
    res.end(JSON.stringify([{ timestamp: Date.now(), ip: '192.168.1.100', type: 'DDoS' }]));
  } else if (req.url === '/api/predictive-intel') {
    res.end(JSON.stringify([{ target: 'Financial Sector', probability: 0.85, timeframe: '48h' }]));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

const wss = new WebSocketServer({ server });

const actions = [
  'Connection established with',
  'Anomalous spike detected at',
  'Bot cluster activated near',
  'Data exfiltration attempt blocked against',
  'Signature match identified for',
  'Coordinated amplification observed on',
  'New phishing infrastructure registered:',
  'Rerouting traffic through',
  'Initializing AI Sentiment Analysis module for',
  'Threat trace completed. Source node:',
  'Deploying automated counter-measure protocol against',
  'Kernel level packet interception logged from'
];

function generateRandomIP() {
  return `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
}

function generateRandomHash() {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

wss.on('connection', (ws) => {
  console.log('Client connected to Information Intelligence Terminal Firehose');
  ws.send(JSON.stringify({
    type: 'LOG',
    data: {
      severity: 'SYS_OP',
      action: 'Backend Firehose WebSocket Connected successfully',
      target: 'SERVER',
      color: 'var(--status-live)'
    }
  }));

  ws.on('close', () => console.log('Client disconnected'));
});

// Broadcast logs periodically (Massive Firehose)
setInterval(() => {
  if (wss.clients.size === 0) return;

  const isCritical = Math.random() > 0.98;
  const isWarn = Math.random() > 0.85;
  const severity = isCritical ? 'CRITICAL' : (isWarn ? 'WARN' : 'INFO');
  
  const action = actions[Math.floor(Math.random() * actions.length)];
  const target = Math.random() > 0.5 ? generateRandomIP() : `NODE-${generateRandomHash()}`;
  
  let color = 'var(--text-dim)';
  if (severity === 'CRITICAL') color = '#eb6f92'; 
  else if (severity === 'WARN') color = '#f6c177'; 
  else if (Math.random() > 0.7) color = '#9ccfd8'; 

  const payload = JSON.stringify({
    type: 'LOG',
    data: { severity, action, target, color }
  });

  wss.clients.forEach(client => {
    if (client.readyState === 1 /* WebSocket.OPEN */) {
      client.send(payload);
    }
  });
}, 200); // Very fast stream from massive AI clusters

server.listen(port, () => {
  console.log(`[INFO] Backend Firehose Node.js Server listening on http://localhost:${port}`);
  console.log(`[INFO] WebSocket server enabled for massive log streaming`);
});
