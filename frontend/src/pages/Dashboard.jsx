import React, { useState, useEffect, useCallback } from 'react';
import { useAuth, API_BASE } from '../context/AuthContext';
import { 
  LogOut, User as UserIcon, Plus, Search, Calendar, 
  Trash2, Edit3, CheckCircle2, Circle, Play, AlertCircle, 
  TrendingUp, BarChart3, Clock, AlertTriangle, ShieldCheck
} from 'lucide-react';

const Dashboard = () => {
  const { token, user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0, completed: 0, inProgress: 0, todo: 0,
    high: 0, medium: 0, low: 0, overdue: 0, completionRate: 0
  });

  // Filter and sort states
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt:desc');
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskStatus, setTaskStatus] = useState('todo');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [modalError, setModalError] = useState('');

  // Fetch Tasks with filters
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (statusFilter) queryParams.append('status', statusFilter);
      if (priorityFilter) queryParams.append('priority', priorityFilter);
      if (search) queryParams.append('search', search);
      if (sortBy) queryParams.append('sortBy', sortBy);

      const res = await fetch(`${API_BASE}/tasks?${queryParams.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, priorityFilter, search, sortBy]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/tasks/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  }, [token]);

  // Refresh lists and stats
  const refreshDashboard = useCallback(() => {
    fetchTasks();
    fetchStats();
  }, [fetchTasks, fetchStats]);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  // Open Modal to create task
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskStatus('todo');
    setTaskPriority('medium');
    setTaskDueDate('');
    setModalError('');
    setIsModalOpen(true);
  };

  // Open Modal to edit task
  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description || '');
    setTaskStatus(task.status);
    setTaskPriority(task.priority);
    setTaskDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
    setModalError('');
    setIsModalOpen(true);
  };

  // Submit modal form
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!taskTitle.trim()) {
      setModalError('Title is required.');
      return;
    }

    const taskData = {
      title: taskTitle,
      description: taskDesc,
      status: taskStatus,
      priority: taskPriority,
      dueDate: taskDueDate || null
    };

    try {
      let url = `${API_BASE}/tasks`;
      let method = 'POST';

      if (editingTask) {
        url = `${API_BASE}/tasks/${editingTask.id || editingTask._id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(taskData)
      });

      if (res.ok) {
        setIsModalOpen(false);
        refreshDashboard();
      } else {
        const errData = await res.json();
        setModalError(errData.message || 'Failed to save task.');
      }
    } catch (err) {
      setModalError('Server connection issue.');
    }
  };

  // Delete task
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        refreshDashboard();
      }
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  // Quick toggle task status
  const handleToggleStatus = async (task) => {
    const nextStatusMap = {
      'todo': 'in-progress',
      'in-progress': 'completed',
      'completed': 'todo'
    };
    const nextStatus = nextStatusMap[task.status] || 'todo';

    try {
      const res = await fetch(`${API_BASE}/tasks/${task.id || task._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        refreshDashboard();
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  // Helper formatting for dates
  const formatDate = (dateStr) => {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Check if task is overdue
  const isOverdue = (task) => {
    if (task.status === 'completed' || !task.dueDate) return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span>TaskFlow</span>
        </div>
        
        <div className="sidebar-user">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              background: 'var(--accent-glow)',
              color: 'var(--accent-light)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {user?.username?.substring(0, 2).toUpperCase()}
            </div>
            <div className="user-info">
              <span className="username">{user?.username}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button onClick={logout} className="btn btn-secondary" style={{ width: '100%', padding: '8px 12px', fontSize: '0.85rem', marginTop: '10px' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Header */}
        <header className="dashboard-header">
          <div className="welcome-text">
            <h1>Workspace Dashboard</h1>
            <p>Welcome back, {user?.username}! Plan your day and track your productivity.</p>
          </div>
          <button onClick={handleOpenCreateModal} className="btn btn-primary">
            <Plus size={18} />
            <span>Create Task</span>
          </button>
        </header>

        {/* Stats Grid */}
        <section className="stats-grid">
          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title">Completion Rate</span>
              <TrendingUp size={18} style={{ color: 'var(--cyan)' }} />
            </div>
            <div className="stat-value">{stats.completionRate}%</div>
            <div className="stat-desc">Ratio of completed tasks</div>
            <div className="progress-container">
              <div className="progress-bar" style={{ width: `${stats.completionRate}%` }}></div>
            </div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title">Overdue Tasks</span>
              <AlertTriangle size={18} style={{ color: stats.overdue > 0 ? 'var(--rose)' : 'var(--text-muted)' }} />
            </div>
            <div className="stat-value" style={{ color: stats.overdue > 0 ? 'var(--rose)' : 'inherit' }}>
              {stats.overdue}
            </div>
            <div className="stat-desc">Tasks past due date</div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title">In Progress</span>
              <Clock size={18} style={{ color: 'var(--accent-light)' }} />
            </div>
            <div className="stat-value">{stats.inProgress}</div>
            <div className="stat-desc">Tasks currently in workflow</div>
          </div>

          <div className="stat-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-title">Total Tasks</span>
              <BarChart3 size={18} style={{ color: 'var(--text-secondary)' }} />
            </div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-desc">Tasks in your workspace</div>
          </div>
        </section>

        {/* Filters */}
        <section className="filter-bar">
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search tasks by title or desc..."
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select 
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select 
            className="filter-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <select 
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="dueDate:asc">Due Date (Ascending)</option>
            <option value="dueDate:desc">Due Date (Descending)</option>
            <option value="title:asc">Alphabetical (A-Z)</option>
          </select>
        </section>

        {/* Tasks List */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '3px solid rgba(99,102,241,0.2)',
              borderTop: '3px solid var(--accent)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : tasks.length === 0 ? (
          <div style={{
            background: 'var(--bg-card)',
            border: '1px dashed var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '60px 20px',
            textAlign: 'center',
            color: 'var(--text-secondary)'
          }}>
            <ShieldCheck size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>No Tasks Found</h3>
            <p style={{ maxWidth: '400px', margin: '0 auto' }}>
              Create a new task, adjust your filters, or search for keywords to find what you are looking for.
            </p>
          </div>
        ) : (
          <section className="tasks-grid">
            {tasks.map(task => (
              <div key={task.id || task._id} className="task-card" style={{
                borderTop: isOverdue(task) ? '2.5px solid var(--rose)' : '1px solid var(--border-color)'
              }}>
                <div className="task-card-header">
                  <h3 className="task-title" style={{
                    textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                    color: task.status === 'completed' ? 'var(--text-secondary)' : 'var(--text-primary)'
                  }}>{task.title}</h3>
                  <button 
                    onClick={() => handleToggleStatus(task)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}
                    title={`Change Status (Current: ${task.status})`}
                  >
                    {task.status === 'completed' && <CheckCircle2 size={20} style={{ color: 'var(--emerald)' }} />}
                    {task.status === 'in-progress' && <Play size={20} style={{ color: 'var(--accent)' }} />}
                    {task.status === 'todo' && <Circle size={20} style={{ color: 'var(--text-muted)' }} />}
                  </button>
                </div>

                <p className="task-description">{task.description}</p>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  <span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span>
                  {isOverdue(task) && <span className="badge badge-high" style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>Overdue</span>}
                </div>

                <div className="task-footer">
                  <span className="task-date" style={{ color: isOverdue(task) ? 'var(--rose)' : 'var(--text-secondary)' }}>
                    <Calendar size={14} />
                    <span>{formatDate(task.dueDate)}</span>
                  </span>
                  
                  <div className="task-actions">
                    <button 
                      onClick={() => handleOpenEditModal(task)}
                      className="btn-icon" 
                      title="Edit Task"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button 
                      onClick={() => handleDeleteTask(task.id || task._id)}
                      className="btn-icon btn-icon-danger" 
                      title="Delete Task"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Task Creator/Editor Modal */}
        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <div className="modal-header">
                <h2 className="modal-title">{editingTask ? 'Edit Task Details' : 'Create New Task'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="modal-close">&times;</button>
              </div>

              {modalError && (
                <div className="alert alert-danger">
                  <AlertCircle size={18} />
                  <span>{modalError}</span>
                </div>
              )}

              <form onSubmit={handleModalSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="title">Task Title</label>
                  <input
                    type="text"
                    id="title"
                    className="form-input"
                    placeholder="e.g. Design app interface dashboard"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="description">Task Description</label>
                  <textarea
                    id="description"
                    className="form-input"
                    placeholder="Explain the scope and details of this task..."
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="status">Status</label>
                    <select
                      id="status"
                      className="form-input"
                      value={taskStatus}
                      onChange={(e) => setTaskStatus(e.target.value)}
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="priority">Priority</label>
                    <select
                      id="priority"
                      className="form-input"
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="dueDate">Due Date</label>
                  <input
                    type="date"
                    id="dueDate"
                    className="form-input"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                  />
                </div>

                <div className="modal-footer">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)} 
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                  >
                    {editingTask ? 'Save Changes' : 'Add Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
