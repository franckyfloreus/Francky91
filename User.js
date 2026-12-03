import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  balance: { type: Number, default: 1000 },
  pin: {
    type: String,
    required: true
  }
});

export default mongoose.model('User', userSchema);
