import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  senderEmail: String,
  receiverEmail: String,
  amount: Number,
  date: { type: Date, default: Date.now }
});

export default mongoose.model('Transaction', transactionSchema);
