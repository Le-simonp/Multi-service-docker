const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const { createClient } = require('redis');

const PORT = process.env.PORT || 3000;
const MONGO_HOST = process.env.MONGO_HOST || 'mongo';
const MONGO_USER = process.env.MONGO_USER || 'root';
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';

// Docker secret is mounted as a file, never passed as a plain env var
const password = fs.readFileSync('/run/secrets/db_password', 'utf8').trim();
const mongoUri =
  `mongodb://${encodeURIComponent(MONGO_USER)}:${encodeURIComponent(password)}` +
  `@${MONGO_HOST}:27017/appdb?authSource=admin`;

const Item = mongoose.model('Item', new mongoose.Schema({ name: String }, { timestamps: true }));
const redis = createClient({ url: REDIS_URL });
redis.on('error', (e) => console.error('redis error', e.message));

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  const ok = mongoose.connection.readyState === 1 && redis.isReady;
  res.status(ok ? 200 : 503).json({ mongo: mongoose.connection.readyState, redis: redis.isReady });
});

app.get('/api/items', async (_req, res) => {
  const cached = await redis.get('items');
  if (cached) return res.set('X-Cache', 'HIT').json(JSON.parse(cached));
  const items = await Item.find().sort({ createdAt: -1 }).limit(50).lean();
  await redis.set('items', JSON.stringify(items), { EX: 30 });
  res.set('X-Cache', 'MISS').json(items);
});

app.post('/api/items', async (req, res) => {
  if (!req.body.name) return res.status(400).json({ error: 'name required' });
  const item = await Item.create({ name: req.body.name });
  await redis.del('items');
  console.log('created item', item.id);
  res.status(201).json(item);
});

(async () => {
  await redis.connect();
  await mongoose.connect(mongoUri);
  app.listen(PORT, () => console.log(`API listening on ${PORT}`));
})().catch((e) => { console.error(e); process.exit(1); });
