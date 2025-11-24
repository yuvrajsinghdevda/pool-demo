const { nanoid } = require('nanoid');

const owners = {};
const tables = {};

function createOwner(email, password) {
  const id = nanoid(8);
  owners[id] = { id, email, password, tables: [] };
  return owners[id];
}

function findOwnerByEmail(email){
  return Object.values(owners).find(o => o.email === email);
}

function createTable(ownerId, name, game, ratePerMinute) {
  const id = nanoid(8);
  tables[id] = {
    id,
    ownerId,
    name,
    game,
    ratePerMinute,
    itemsCatalog: [
      { id: 'i1', name: 'Cold Drink', price: 40 },
      { id: 'i2', name: 'Chips', price: 20 },
      { id: 'i3', name: 'Water Bottle', price: 10 }
    ],
    session: null
  };
  owners[ownerId].tables.push(id);
  return tables[id];
}

module.exports = { owners, tables, createOwner, findOwnerByEmail, createTable };
