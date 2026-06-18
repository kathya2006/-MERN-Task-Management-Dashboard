import mongoose from 'mongoose';
import { dbState } from '../config/db.js';
import { readData, writeData, generateId } from '../config/mockDb.js';

// MongoDB Schema
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  status: { type: String, enum: ['todo', 'in-progress', 'completed'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

const MongoTask = mongoose.model('Task', TaskSchema);

// Helper Query class for mock chaining (.sort())
class MockQuery {
  constructor(tasks) {
    this.tasks = tasks;
  }

  sort(sortOptions) {
    if (!sortOptions) return this;
    const key = Object.keys(sortOptions)[0];
    const order = sortOptions[key]; // 1 or -1

    this.tasks.sort((a, b) => {
      let valA = a[key];
      let valB = b[key];

      // Handle null/missing values
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      // Handle dates
      if (key === 'dueDate' || key === 'createdAt') {
        const timeA = new Date(valA).getTime();
        const timeB = new Date(valB).getTime();
        return order * (timeA - timeB);
      }

      // Handle strings
      if (typeof valA === 'string') {
        return order * valA.localeCompare(valB);
      }

      return order * (valA - valB);
    });

    return this;
  }

  // To make it awaitable
  async then(resolve) {
    resolve(this.tasks);
  }
}

// Unified Task Interface
const Task = {
  find: (query) => {
    if (!dbState.isMock) {
      return MongoTask.find(query);
    }

    const { tasks } = readData();
    let filteredTasks = tasks;

    // Apply filters
    if (query) {
      filteredTasks = tasks.filter(task => {
        for (const key in query) {
          const val = query[key];
          
          if (key === 'user') {
            if (task.user !== val) return false;
          } else if (key === 'title' && val && typeof val === 'object' && val.$regex) {
            // Regex title/description search
            const regex = new RegExp(val.$regex, val.$options || 'i');
            const matchTitle = regex.test(task.title || '');
            const matchDesc = regex.test(task.description || '');
            if (!matchTitle && !matchDesc) return false;
          } else {
            // Standard exact match
            if (task[key] !== val) return false;
          }
        }
        return true;
      });
    }

    // Return custom chainable query object
    return new MockQuery(filteredTasks.map(t => ({ ...t, id: t._id })));
  },

  findById: async (id) => {
    if (!dbState.isMock) {
      return await MongoTask.findById(id);
    }

    const { tasks } = readData();
    const task = tasks.find(t => t._id === id);
    if (!task) return null;

    return { ...task, id: task._id };
  },

  create: async (taskData) => {
    if (!dbState.isMock) {
      return await MongoTask.create(taskData);
    }

    const data = readData();
    const newTask = {
      _id: generateId(),
      title: taskData.title,
      description: taskData.description || '',
      status: taskData.status || 'todo',
      priority: taskData.priority || 'medium',
      dueDate: taskData.dueDate ? new Date(taskData.dueDate).toISOString() : null,
      user: taskData.user,
      createdAt: new Date().toISOString()
    };

    data.tasks.push(newTask);
    writeData(data);

    return { ...newTask, id: newTask._id };
  },

  findByIdAndUpdate: async (id, updateData, options) => {
    if (!dbState.isMock) {
      return await MongoTask.findByIdAndUpdate(id, updateData, options);
    }

    const data = readData();
    const taskIndex = data.tasks.findIndex(t => t._id === id);
    if (taskIndex === -1) return null;

    const task = data.tasks[taskIndex];
    const updatedTask = {
      ...task,
      ...updateData,
      // Handle MongoDB date updates or formatting
      dueDate: updateData.dueDate ? new Date(updateData.dueDate).toISOString() : task.dueDate
    };

    data.tasks[taskIndex] = updatedTask;
    writeData(data);

    return { ...updatedTask, id: updatedTask._id };
  },

  findByIdAndDelete: async (id) => {
    if (!dbState.isMock) {
      return await MongoTask.findByIdAndDelete(id);
    }

    const data = readData();
    const taskIndex = data.tasks.findIndex(t => t._id === id);
    if (taskIndex === -1) return null;

    const deletedTask = data.tasks.splice(taskIndex, 1)[0];
    writeData(data);

    return { ...deletedTask, id: deletedTask._id };
  }
};

export default Task;
export { MongoTask };
