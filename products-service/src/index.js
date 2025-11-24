const express = require('express');
const app = express();
const PORT = 3001; // Internal port

app.use(express.json());

// In-memory product inventory (for demonstration)
let products = [
    { id: 'p001', name: 'Laptop', price: 1200, inventory: 5 },
    { id: 'p002', name: 'Monitor', price: 300, inventory: 10 },
    { id: 'p003', name: 'Keyboard', price: 50, inventory: 2 }
];

// Health check
app.get('/health', (req, res) => res.send('Product Service is running.'));

// 1. Get all products
app.get('/products', (req, res) => {
    res.json(products.map(({ inventory, ...product }) => product)); // Don't expose inventory publicly
});

// 2. Get product by ID (used for validation by Order Service)
app.get('/products/:id', (req, res) => {
    const product = products.find(p => p.id === req.params.id);
    if (product) {
        // Return product details, including inventory for validation checks
        res.json(product); 
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});

// 3. Endpoint to reserve/decrement inventory (called by Order Service)
app.post('/reserve-inventory', (req, res) => {
    const { productId, quantity } = req.body;
    const product = products.find(p => p.id === productId);

    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    
    if (product.inventory < quantity) {
        return res.status(400).json({ message: 'Insufficient inventory' });
    }

    // Decrement inventory (Commit/Transactional step)
    product.inventory -= quantity;
    console.log(`Reserved ${quantity} units of ${productId}. Remaining: ${product.inventory}`);
    
    res.json({ message: 'Inventory reserved successfully', remaining: product.inventory });
});

app.listen(PORT, () => console.log(`Product Service listening on port ${PORT}`));