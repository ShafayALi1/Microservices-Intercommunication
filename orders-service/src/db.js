const mongoose = require('mongoose');

// --- Environment Variables (Matching docker-compose.yml setup) ---
const DB_USER = process.env.MONGO_INITDB_ROOT_USERNAME || 'root'; 
const DB_PASSWORD = process.env.MONGO_INITDB_ROOT_PASSWORD || 'example';
const DB_HOST = 'mongodb'; // <-- CRITICAL: Use the Docker Compose service name
const DB_PORT = process.env.DB_PORT || 27017;
const DB_NAME = 'ordersdb'; // The database where order data is stored

// URI structure: mongodb://user:pass@host:port/targetDb?authSource=admin
const uri = `mongodb://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}?authSource=admin`; 

const MAX_RETRIES = 20;
let attempts = 0;

async function connectWithRetry() {
  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully to database:', DB_NAME);
  } catch (err) {
    attempts++;
    if (attempts >= MAX_RETRIES) {
      console.error(`❌ Mongo connect failed (try ${attempts}/${MAX_RETRIES}): Giving up after max retries.`, err.message);
      process.exit(1);
    }
    
    // Log the attempt and back off
    console.error(`❌ Mongo connect attempt ${attempts}/${MAX_RETRIES} failed. Retrying... Error:`, err.message);
    // Exponential backoff with a minimum of 500ms and max 5000ms
    const backoff = Math.min(5000, 500 + attempts * 250);
    setTimeout(connectWithRetry, backoff);
  }
}

connectWithRetry();