const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { nanoid } = require('nanoid');
const store = require('./data-store');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post('/api/owner/signup', (req, res) => {
  const { email, password } = req.body;
  if (store.findOwnerByEmail(email)) return res.status(400).json({ error: 'Email exists' });
  const owner = store.createOwner(email, password);
  res.json({ ownerId: owner.id });
});

app.post('/api/owner/login', (req, res) => {
  const { email, password } = req.body;
  const owner = store.findOwnerByEmail(email);
  if (!owner || owner.password !== password) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ ownerId: owner.id });
});

app.post('/api/owner/:ownerId/tables', (req, res) => {
  const { ownerId } = req.params;
  const { name, game, ratePerMinute } = req.body;
  if (!store.owners[ownerId]) return res.status(404).json({ error: 'Owner not found' });
  const table = store.createTable(ownerId, name, game, Number(ratePerMinute));
  res.json({ table });
});

app.get('/api/owner/:ownerId/tables', (req, res) => {
  const { ownerId } = req.params;
  const list = (store.owners[ownerId] || {}).tables || [];
  const result = list.map(id => store.tables[id]);
  res.json({ tables: result });
});

app.post('/api/table/:tableId/start', (req, res) => {
  const { tableId } = req.params;
  const table = store.tables[tableId];
  if (!table) return res.status(404).json({ error: 'Table not found' });
  if (table.session && table.session.status === 'running') return res.status(400).json({ error: 'Already running' });
  table.session = {
    id: nanoid(8),
    startedAt: Date.now(),
    elapsedMs: 0,
    extras: [],
    status: 'running'
  };
  res.json({ session: table.session });
});

app.post('/api/table/:tableId/add-item', (req, res) => {
  const { tableId } = req.params;
  const { itemId, qty } = req.body;
  const table = store.tables[tableId];
  if (!table || !table.session) return res.status(400).json({ error: 'No active session' });
  const item = table.itemsCatalog.find(i => i.id === itemId);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  table.session.extras.push({ id: item.id, name: item.name, price: item.price, qty: qty || 1 });
  res.json({ session: table.session });
});

app.post('/api/table/:tableId/stop', (req, res) => {
  const { tableId } = req.params;
  const table = store.tables[tableId];
  if (!table || !table.session) return res.status(400).json({ error: 'No active session' });
  const now = Date.now();
  const elapsed = now - table.session.startedAt + (table.session.elapsedMs || 0);
  table.session.status = 'stopped';
  table.session.finalElapsedMs = elapsed;
  const minutes = Math.ceil(elapsed / 60000);
  const timeAmount = (minutes * table.ratePerMinute);
  const extrasAmount = (table.session.extras || []).reduce((s, e) => s + (e.price * (e.qty || 1)), 0);
  table.session.bill = { minutes, timeAmount, extrasAmount, total: timeAmount + extrasAmount };
  res.json({ session: table.session });
});

app.get('/api/table/:tableId/session', (req, res) => {
  const { tableId } = req.params;
  const table = store.tables[tableId];
  if (!table) return res.status(404).json({ error: 'Table not found' });
  const session = table.session || null;
  if (session && session.status === 'running') {
    const elapsed = Date.now() - session.startedAt + (session.elapsedMs || 0);
    const minutes = Math.ceil(elapsed / 60000);
    const timeAmount = (minutes * table.ratePerMinute);
    const extrasAmount = (session.extras || []).reduce((s, e) => s + (e.price * (e.qty || 1)), 0);
    return res.json({ session: { status: 'running', startedAt: session.startedAt, elapsedMs: elapsed, minutes, timeAmount, extrasAmount, total: timeAmount + extrasAmount } });
  }
  res.json({ session });
});

app.get('/api/table/:tableId/info', (req, res) => {
  const table = store.tables[req.params.tableId];
  if (!table) return res.status(404).json({ error: 'Table not found' });
  res.json({ id: table.id, name: table.name, game: table.game, ratePerMinute: table.ratePerMinute, itemsCatalog: table.itemsCatalog });
});

app.listen(4000, () => console.log('Backend running on http://localhost:4000'));
