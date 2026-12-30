import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local .env during development/CLI; Vercel injects env vars automatically
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export function getConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  return {
    nodeEnv,
    port: Number(process.env.PORT) || 5000,
    mongodbUri: process.env.MONGODB_URI || '',
    jwtSecret:
      process.env.JWT_SECRET ||
      (nodeEnv === 'test'
        ? 'test_jwt_secret_for_automated_tests_only'
        : 'dev_fallback_secret_set_jwt_secret_in_env'),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    adminName: process.env.ADMIN_NAME || 'Portal Administrator',
    adminEmail: process.env.ADMIN_EMAIL || 'admin@knowyourconstitution.in',
    adminPassword: process.env.ADMIN_PASSWORD || 'Admin@Constitution2026',
  };
}

let cached = globalThis._kycMongooseCache;
if (!cached) {
  cached = globalThis._kycMongooseCache = { conn: null, promise: null };
}

export async function connectDB(uriOverride) {
  const uri = uriOverride || getConfig().mongodbUri;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    if (!process.env.VERCEL && uri.startsWith('mongodb+srv://')) {
      dns.setDefaultResultOrder('ipv4first');
    }
    const opts = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    };
    cached.promise = mongoose
      .connect(uri, opts)
      .catch(async (err) => {
        if (
          !process.env.VERCEL &&
          uri.startsWith('mongodb+srv://') &&
          /querySrv|ECONNREFUSED|ETIMEOUT/i.test(err?.message || '')
        ) {
          dns.setServers(['8.8.8.8', '1.1.1.1']);
          return mongoose.connect(uri, opts);
        }
        throw err;
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export async function disconnectDB() {
  cached.conn = null;
  cached.promise = null;
  await mongoose.disconnect();
}
