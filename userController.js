import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';

export const getBalance = async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ balance: user.balance });
};

export const transferMoney = async (req, res) => {
  const { email, amount, pin } = req.body;
  const transferAmount = Number(amount);

  const sender = await User.findById(req.user.id);
  const receiver = await User.findOne({ email });

  if (!pin) return res.status(400).json({ message: "PIN required" });
  if (!/^\d{4}$/.test(pin)) return res.status(400).json({ message: "PIN must be exactly 4 digits." });
  const pinMatch = await bcrypt.compare(pin, sender.pin);
  if (!pinMatch) return res.status(401).json({ message: "Invalid PIN" });

  if (!receiver) return res.status(404).json({ message: "Receiver not found" });
  if (sender.email === receiver.email) return res.status(400).json({ message: "Cannot send to self" });
  if (isNaN(transferAmount) || transferAmount <= 0) return res.status(400).json({ message: "Invalid amount" });
  if (sender.balance < transferAmount) return res.status(400).json({ message: "Insufficient funds" });

  sender.balance -= transferAmount;
  receiver.balance += transferAmount;

  await sender.save();
  await receiver.save();

  await Transaction.create({
    senderEmail: sender.email,
    receiverEmail: receiver.email,
    amount: transferAmount
  });

  res.json({ message: "Transfer successful" });
};

export const getTransactions = async (req, res) => {
  const user = await User.findById(req.user.id);
  const txns = await Transaction.find({
    $or: [
      { senderEmail: user.email },
      { receiverEmail: user.email }
    ]
  }).sort({ date: -1 });

  res.json(txns);
};

export const depositMoney = async (req, res) => {
  const { amount } = req.body;
  const user = await User.findById(req.user.id);

  const numericAmount = Number(amount); 

  if (isNaN(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  user.balance += numericAmount;
  await user.save();

  await Transaction.create({
    senderEmail: "Deposit",
    receiverEmail: user.email,
    amount: numericAmount,
    timestamp: new Date(),
  });

  res.json({ message: "Deposit successful", balance: user.balance });
};


export const updatePin = async (req, res) => {
  const { password, newPin } = req.body;
  if (!/^\d{4}$/.test(newPin)) {
    return res.status(400).json({ message: "PIN must be exactly 4 digits." });
  }
  try {
    const user = await User.findById(req.user.id);
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) return res.status(401).json({ message: "Invalid password" });

    user.pin = await bcrypt.hash(newPin, 10);
    await user.save();
    res.json({ message: "PIN updated successfully" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};