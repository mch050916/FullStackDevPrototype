const mongoose = require('mongoose');
const app = require('./app');

const PORT = Number(process.env.PORT) || 8080;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cloudkitchen-pro';

mongoose
  .connect(MONGODB_URI)
  .then(() => app.listen(PORT, () => console.log(`CloudKitchen API on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
