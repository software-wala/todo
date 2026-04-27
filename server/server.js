import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3002;
const DATA_DIR = process.cwd();
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

app.use(cors());
app.use(express.json());

// Initialize files if they don't exist
const initFiles = async () => {
    try {
        await fs.access(TASKS_FILE);
    } catch {
        await fs.writeFile(TASKS_FILE, JSON.stringify({}, null, 2));
    }
    try {
        await fs.access(USERS_FILE);
    } catch {
        await fs.writeFile(USERS_FILE, JSON.stringify([], null, 2));
    }
};

// Auth: Signup
app.post('/api/auth/signup', async (req, res) => {
    try {
        const { username, password } = req.body;
        const users = JSON.parse(await fs.readFile(USERS_FILE, 'utf-8'));
        
        if (users.find(u => u.username === username)) {
            return res.status(400).json({ error: 'Username already exists' });
        }

        const newUser = { id: Date.now().toString(), username, password };
        users.push(newUser);
        await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
        
        res.json({ success: true, user: { id: newUser.id, username: newUser.username } });
    } catch (error) {
        res.status(500).json({ error: 'Signup failed' });
    }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const users = JSON.parse(await fs.readFile(USERS_FILE, 'utf-8'));
        const user = users.find(u => u.username === username && u.password === password);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        res.json({ success: true, user: { id: user.id, username: user.username } });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
});

// Tasks: Get for user
app.get('/api/tasks', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const data = JSON.parse(await fs.readFile(TASKS_FILE, 'utf-8'));
        res.json(data[userId] || []);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read tasks' });
    }
});

// Tasks: Save for user
app.post('/api/tasks', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });

        const data = JSON.parse(await fs.readFile(TASKS_FILE, 'utf-8'));
        data[userId] = req.body;
        await fs.writeFile(TASKS_FILE, JSON.stringify(data, null, 2));
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save tasks' });
    }
});

app.listen(PORT, async () => {
    await initFiles();
    console.log(`[Backend] Running on http://localhost:${PORT}`);
});

