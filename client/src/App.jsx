import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Trash2, Edit2, Calendar, Clock, Trophy, Sparkles, LogOut, User, Lock, ArrowRight } from 'lucide-react';

// ─── localStorage "backend" ────────────────────────────────────────────────────
// All data is stored in the browser's localStorage and persists until the
// browser cache / site data is cleared. No server required.

const LS_USERS = 'df_users';
const LS_TASKS = 'df_tasks';

const getUsers = () => JSON.parse(localStorage.getItem(LS_USERS) || '[]');
const saveUsers = (users) => localStorage.setItem(LS_USERS, JSON.stringify(users));

const getTasks = () => JSON.parse(localStorage.getItem(LS_TASKS) || '{}');
const saveTasks = (data) => localStorage.setItem(LS_TASKS, JSON.stringify(data));

const api = {
  signup(username, password) {
    const users = getUsers();
    if (users.find(u => u.username === username)) {
      return { error: 'Username already exists' };
    }
    const newUser = { id: Date.now().toString(), username, password };
    saveUsers([...users, newUser]);
    return { user: { id: newUser.id, username: newUser.username } };
  },

  login(username, password) {
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) return { error: 'Invalid credentials' };
    return { user: { id: user.id, username: user.username } };
  },

  fetchTasks(userId) {
    const data = getTasks();
    return Array.isArray(data[userId]) ? data[userId] : [];
  },

  persistTasks(userId, tasks) {
    const data = getTasks();
    data[userId] = tasks;
    saveTasks(data);
  },
};
// ──────────────────────────────────────────────────────────────────────────────

function AuthView({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = isLogin
      ? api.login(username, password)
      : api.signup(username, password);

    if (result.error) {
      setError(result.error);
    } else {
      onLogin(result.user);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0f172a]">
      <div className="fixed top-[-10%] left-[-10%] w-[400px] h-[400px] bg-sky-500/20 blur-[100px] rounded-full -z-10 animate-pulse" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-500/20 blur-[100px] rounded-full -z-10 animate-pulse delay-1000" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass p-8 rounded-3xl border border-white/10"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black mb-2 tracking-tight">
            Daily <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">Focus</span>
          </h1>
          <p className="text-slate-400 font-medium">
            {isLogin ? 'Welcome back, brilliant mind!' : 'Start your journey to excellence'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Username"
              required
              className="w-full glass bg-slate-800/40 pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 ring-sky-500/20 transition-all border-white/5"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              type="password"
              placeholder="Password"
              required
              className="w-full glass bg-slate-800/40 pl-12 pr-4 py-4 rounded-2xl outline-none focus:ring-4 ring-sky-500/20 transition-all border-white/5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm font-medium text-center px-4 py-2 bg-red-400/10 rounded-xl border border-red-400/20">
              {error}
            </p>
          )}

          <button 
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white font-bold text-lg hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2"
          >
            {isLogin ? 'Login' : 'Sign Up'} <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-slate-400 hover:text-sky-400 transition-colors font-medium text-sm"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // Load tasks from localStorage (instant, no network)
      setTasks(api.fetchTasks(user.id));
      setIsLoading(false);
    }
  }, [user]);

  const persistAndSet = (newTasks) => {
    setTasks(newTasks);
    if (user) api.persistTasks(user.id, newTasks);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setTasks([]);
    localStorage.removeItem('user');
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    if (editingId) {
      const updatedTasks = tasks.map(t => 
        t.id === editingId ? { ...t, text: inputValue } : t
      );
      persistAndSet(updatedTasks);
      setEditingId(null);
    } else {
      const newTask = {
        id: Date.now(),
        text: inputValue,
        completed: false,
        createdAt: new Date().toISOString()
      };
      persistAndSet([newTask, ...tasks]);
    }
    setInputValue('');
  };

  const toggleComplete = (id) => {
    const updatedTasks = tasks.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    persistAndSet(updatedTasks);
  };

  const deleteTask = (id) => {
    const updatedTasks = tasks.filter(t => t.id !== id);
    persistAndSet(updatedTasks);
  };

  const startEdit = (task) => {
    setInputValue(task.text);
    setEditingId(task.id);
  };

  if (!user) {
    return <AuthView onLogin={handleLogin} />;
  }

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="min-h-screen bg-[#0f172a] selection:bg-sky-500/30 p-6 md:p-12">
      <div className="fixed top-[-10%] left-[-10%] w-[400px] h-[400px] bg-sky-500/20 blur-[100px] rounded-full -z-10 animate-pulse" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-500/20 blur-[100px] rounded-full -z-10 animate-pulse delay-1000" />

      <div className="max-w-3xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-4xl md:text-5xl font-extrabold tracking-tight"
              >
                Daily <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">Focus</span>
              </motion.h1>
              <button 
                onClick={handleLogout}
                className="ml-4 p-2 hover:bg-white/10 rounded-xl text-slate-400 hover:text-red-400 transition-all flex items-center gap-2 group"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">Logout</span>
              </button>
            </div>
            <p className="text-slate-400 flex items-center gap-2 font-medium">
              <Calendar className="w-4 h-4" /> {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} • {user.username}
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="glass px-6 py-3 rounded-2xl text-center">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Success Rate</p>
              <p className="text-2xl font-black text-sky-400">
                {tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0}%
              </p>
            </div>
          </div>
        </header>

        <form onSubmit={addTask} className="relative mb-12">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={editingId ? "Update your task..." : "What's the main focus for today?"}
            className="w-full glass bg-slate-800/40 px-6 py-5 rounded-3xl outline-none focus:ring-4 ring-sky-500/20 text-lg transition-all pr-16 border-white/5 placeholder:text-slate-500"
          />
          <button 
            type="submit"
            className="absolute right-3 top-3 bottom-3 w-12 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform shadow-lg shadow-sky-500/20"
          >
            {editingId ? <Sparkles className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
          </button>
        </form>

        <div className="space-y-12">
          <section>
            <div className="flex items-center gap-3 mb-6">
              <Clock className="w-5 h-5 text-sky-400" />
              <h2 className="text-xl font-bold">Planned Tasks</h2>
              <span className="ml-auto bg-slate-800 px-3 py-1 rounded-full text-xs font-bold text-slate-400">
                {pendingTasks.length} Remaining
              </span>
            </div>
            
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {pendingTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, x: 20 }}
                    className="glass flex items-center p-5 rounded-2xl group border-l-4 border-transparent hover:border-sky-400 transition-all"
                  >
                    <button 
                      onClick={() => toggleComplete(task.id)}
                      className="w-8 h-8 rounded-xl border-2 border-slate-700 flex items-center justify-center hover:border-sky-400 transition-colors mr-4"
                    >
                      <div className="w-4 h-4 rounded-md bg-sky-400 opacity-0 group-hover:opacity-20 transition-opacity" />
                    </button>
                    <span className="flex-1 text-lg font-medium">{task.text}</span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(task)} className="p-2 hover:bg-slate-700/50 rounded-xl text-slate-400 hover:text-sky-400 transition-all">
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button onClick={() => deleteTask(task.id)} className="p-2 hover:bg-red-500/10 rounded-xl text-slate-400 hover:text-red-400 transition-all">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {pendingTasks.length === 0 && !isLoading && (
                <div className="text-center py-12 glass rounded-3xl border-dashed">
                  <p className="text-slate-500 font-medium">All clear! Relax or add a new focus.</p>
                </div>
              )}
            </div>
          </section>

          {completedTasks.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-6">
                <Trophy className="w-5 h-5 text-amber-400" />
                <h2 className="text-xl font-bold">Successfully Completed</h2>
                <span className="ml-auto bg-green-500/10 px-3 py-1 rounded-full text-xs font-bold text-green-400">
                  Done
                </span>
              </div>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {completedTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-slate-800/20 backdrop-blur-sm flex items-center p-4 rounded-xl border border-white/5 group opacity-70 hover:opacity-100 transition-all"
                    >
                      <button 
                        onClick={() => toggleComplete(task.id)}
                        className="w-7 h-7 rounded-lg bg-green-500/20 border border-green-500/50 flex items-center justify-center mr-4"
                      >
                        <Check className="w-4 h-4 text-green-400" />
                      </button>
                      <span className="flex-1 line-through text-slate-500 font-medium">{task.text}</span>
                      <button onClick={() => deleteTask(task.id)} className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-400 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          )}
        </div>

        <footer className="mt-20 py-8 border-t border-white/5 text-center">
          <p className="text-slate-500 text-sm font-medium flex items-center justify-center gap-2">
            Stay Brilliant, <span className="text-slate-300">Shishir Nepal</span> • Built with Excellence
          </p>
        </footer>
      </div>
    </div>
  );
}
