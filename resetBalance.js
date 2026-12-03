// ES Module version of resetBalance.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js'; // 👈 make sure this file also uses export default

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const resetBalances = async () => {
  try {
    await User.updateMany({}, { balance: 1000 });
    console.log("✅ All user balances have been reset to 1000.");
    mongoose.disconnect();
  } catch (err) {
    console.error("❌ Error resetting balances:", err);
    mongoose.disconnect();
  }
};

resetBalances();
