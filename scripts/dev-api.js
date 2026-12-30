import app from '../api/_lib/app.js';
import { connectDB, getConfig } from '../api/_lib/db.js';

async function startLocalApi() {
  const { port } = getConfig();
  app.listen(port, () => {
    console.log(`Local MongoDB API bridge running at http://localhost:${port}/api`);
  });

  try {
    await connectDB();
    console.log('Connected to MongoDB.');
  } catch (err) {
    console.warn('Initial MongoDB connection warning:', err.message);
    console.warn('The API server is still listening and will retry MongoDB on incoming requests.');
  }
}

startLocalApi();
