const path = require('path');
const fs = require('fs');
const express = require('express');
const { WebSocketServer } = require('ws');

const app = express();
const PORT = process.env.PORT || 3000;
const VIDEOS_DIR = path.join(__dirname, 'videos');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/videos', express.static(VIDEOS_DIR));

app.get('/control', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'control', 'index.html'));
});

app.get('/display', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'display', 'index.html'));
});

app.get('/api/videos', (_req, res) => {
  fs.readdir(VIDEOS_DIR, (err, files) => {
    if (err) {
      res.status(500).json({ error: 'Unable to list videos' });
      return;
    }
    const mp4Files = files.filter((file) => file.toLowerCase().endsWith('.mp4'));
    res.json(mp4Files);
  });
});

const server = app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

const wss = new WebSocketServer({ server, path: '/ws' });
const clients = new Set();

wss.on('connection', (ws) => {
  const client = { socket: ws, role: 'unknown' };
  clients.add(client);

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      if (message.type === 'register' && message.role) {
        client.role = message.role;
        ws.send(JSON.stringify({ type: 'registered', role: client.role }));
        return;
      }

      if (message.type === 'playVideo' || message.type === 'showText') {
        broadcastToRole('display', message);
      }
    } catch (err) {
      console.error('Invalid message', err);
    }
  });

  ws.on('close', () => {
    clients.delete(client);
  });

  ws.send(JSON.stringify({ type: 'hello', message: 'Connected to server' }));
});

function broadcastToRole(role, payload) {
  const stringified = JSON.stringify(payload);
  for (const client of clients) {
    if (client.role === role) {
      client.socket.send(stringified);
    }
  }
}
