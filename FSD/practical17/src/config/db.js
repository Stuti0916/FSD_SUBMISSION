import mongoose from 'mongoose';

export async function connectToDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined.');
  }
  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri, {
    autoIndex: true
  });

  const { connection } = mongoose;
  connection.on('connected', () => {
    console.log('✅ MongoDB connected');
  });
  connection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err);
  });
  return connection;
}