import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const register = async (req, res) => {
  const { name, email, password, pin } = req.body;

  if (!/^\d{4}$/.test(pin)) {
    return res.status(400).json({ message: "PIN must be exactly 4 digits." });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const hashedPin = await bcrypt.hash(pin, 10);

    const newUser = await User.create({ name, email, password: hashed, pin: hashedPin }); // <-- pin included

    res.status(201).json({ message: "User created successfully" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Wrong password" });

    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET);
    res.json({ token });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
};
