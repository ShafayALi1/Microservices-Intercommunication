const express = require('express');
const app = express();
const PORT = 3004; // Internal port

app.use(express.json());

// Simplified hardcoded users for login demonstration
const authorizedUsers = {
    "user1": "pass123",
    "alice": "secret"
};

// Health check endpoint
app.get('/health', (req, res) => res.send('Auth Service is running.'));

// Basic login endpoint
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
    }

    if (authorizedUsers[username] === password) {
        // In a real application, you would generate a JWT here.
        // For demonstration, we just return a success message and a mock token.
        const mockToken = `MOCK_JWT_${username}_${Date.now()}`;
        console.log(`User ${username} logged in successfully.`);
        return res.json({ 
            message: "Login successful", 
            token: mockToken,
            userId: username === 'alice' ? 'u101' : 'u999' // Map to a known user ID for testing
        });
    } else {
        return res.status(401).json({ message: "Invalid credentials" });
    }
});

app.listen(PORT, () => console.log(`Auth Service listening on port ${PORT}`));