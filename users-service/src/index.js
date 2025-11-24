const express = require('express');
const app = express();
const PORT = 3002; // Internal port

app.use(express.json());

// In-memory data store for simplicity (no need for a second database in this demo)
const users = [
    { id: 'u101', username: 'alice', email: 'alice@example.com' },
    { id: 'u102', username: 'bob', email: 'bob@example.com' }
];

// Health check endpoint
app.get('/health', (req, res) => res.send('User Service is running.'));

// Get all users
app.get('/users', (req, res) => {
    res.json(users);
});

// Get user by ID (used for validation by Order Service)
app.get('/users/:id', (req, res) => {
    const user = users.find(u => u.id === req.params.id);
    if (user) {
        res.json(user);
    } else {
        res.status(404).json({ message: 'User not found' });
    }
});

app.listen(PORT, () => console.log(`User Service listening on port ${PORT}`));