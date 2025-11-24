const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios'); // <-- Added HTTP client

require('./db'); 
const Order = require('./order.model'); 

const app = express();
const PORT = 3003;

app.use(bodyParser.json());

// Base URLs for other microservices (using their Docker Compose service names as hostnames)
const PRODUCT_SERVICE_URL = 'http://products-service:3001';
const USER_SERVICE_URL = 'http://users-service:3002';


app.get('/health', (req, res) => res.send('Order Service is running.'));

// Route to create a new order with cross-service validation
app.post('/orders', async (req, res) => {
    const { userId, productId, quantity } = req.body;

    if (!userId || !productId || !quantity || quantity <= 0) {
        return res.status(400).json({ message: 'Missing required fields or invalid quantity.' });
    }

    let productData;
    let userData;

    console.log(`[Order] Starting order process for User: ${userId}, Product: ${productId}`);

    try {
        // ----------------------------------------------------
        // STEP 1: VALIDATE USER (Call User Service)
        // ----------------------------------------------------
        const userResponse = await axios.get(`${USER_SERVICE_URL}/users/${userId}`);
        userData = userResponse.data;
        console.log(`[Order] User ${userId} successfully validated.`);
        
        // ----------------------------------------------------
        // STEP 2: VALIDATE PRODUCT & INVENTORY (Call Product Service)
        // ----------------------------------------------------
        const productResponse = await axios.get(`${PRODUCT_SERVICE_URL}/products/${productId}`);
        productData = productResponse.data;

        if (productData.inventory < quantity) {
            return res.status(400).json({ 
                message: `Insufficient inventory for product ${productId}. Available: ${productData.inventory}` 
            });
        }
        
        // ----------------------------------------------------
        // STEP 3: RESERVE INVENTORY (Call Product Service)
        // ----------------------------------------------------
        const reserveResponse = await axios.post(`${PRODUCT_SERVICE_URL}/reserve-inventory`, {
            productId: productId,
            quantity: quantity
        });

        console.log(`[Order] Inventory successfully reserved: ${reserveResponse.data.remaining} units left.`);
        
        // ----------------------------------------------------
        // STEP 4: SAVE ORDER TO DB (Write to MongoDB)
        // ----------------------------------------------------
        const newOrder = new Order({ userId, productId, quantity, totalAmount: productData.price * quantity });
        const savedOrder = await newOrder.save();

        console.log(`[Order] Order ${savedOrder._id} saved to MongoDB.`);
        
        res.status(201).json({ 
            message: 'Order created successfully!', 
            order: savedOrder, 
            user: userData,
            productDetails: { name: productData.name, price: productData.price }
        });

    } catch (error) {
        let errorMessage = 'An unknown internal error occurred.';
        let statusCode = 500;

        if (error.response) {
            // Error from another microservice (4xx or 5xx)
            errorMessage = `Service communication error with ${error.config.url}: ${error.response.data.message}`;
            statusCode = error.response.status;
        } else if (error.code === 'ECONNREFUSED') {
             // Error when a service is not reachable
             errorMessage = `Critical: Could not connect to a required microservice. Check network.`;
        } else if (error.message) {
            errorMessage = `Database or local error: ${error.message}`;
        }
        
        console.error(`[Order] Order creation failed. Status ${statusCode}. Error:`, errorMessage);
        res.status(statusCode).json({ message: 'Order processing failed.', details: errorMessage });
    }
});

app.listen(PORT, () => console.log(`Order Service listening on port ${PORT}`));