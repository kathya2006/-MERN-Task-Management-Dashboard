import mongoose from 'mongoose';
import { dbState } from '../config/db.js';
import { readData, writeData, generateId } from '../config/mockDb.js';

// MongoDB Schema
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const MongoUser = mongoose.model('User', UserSchema);

// Unified Wrapper
const User = {
  // Find one user by criteria (e.g. email or username)
  findOne: async (query) => {
    if (!dbState.isMock) {
      return await MongoUser.findOne(query);
    }
    
    const { users } = readData();
    const key = Object.keys(query)[0];
    const val = query[key];
    
    const user = users.find(u => u[key] === val);
    if (!user) return null;
    
    // Return a copy with string ID for compatibility
    return { ...user, id: user._id };
  },

  // Find user by id
  findById: async (id) => {
    if (!dbState.isMock) {
      return await MongoUser.findById(id);
    }
    
    const { users } = readData();
    const user = users.find(u => u._id === id);
    if (!user) return null;
    
    return { ...user, id: user._id };
  },

  // Create a new user
  create: async (userData) => {
    if (!dbState.isMock) {
      return await MongoUser.create(userData);
    }
    
    const data = readData();
    const newUser = {
      _id: generateId(),
      username: userData.username,
      email: userData.email,
      password: userData.password,
      createdAt: new Date().toISOString()
    };
    
    data.users.push(newUser);
    writeData(data);
    
    return { ...newUser, id: newUser._id };
  }
};

export default User;
export { MongoUser };
