require('dotenv').config();
const mongoose = require('mongoose');
const Ticket = require('./models/Ticket');

async function seed(){
  const MONGO = process.env.MONGO_URI;
  if (!MONGO) {
    console.log('Please set MONGO_URI in .env to seed DB.');
    process.exit(1);
  }
  await mongoose.connect(MONGO);
  await Ticket.deleteMany({});
  const sample = [
    { title: 'Cannot login to app', description: 'User reports 500 on login', priority: 'High', createdBy: 'Alice' },
    { title: 'Feature request: export CSV', description: 'Add export feature', priority: 'Low', createdBy: 'Bob' },
    { title: 'UI glitch on mobile', description: 'Buttons overflow', priority: 'Medium', createdBy: 'Charlie' }
  ];
  await Ticket.insertMany(sample);
  console.log('Seeded sample tickets.');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
