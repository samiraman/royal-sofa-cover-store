
const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

// Automatic port system
const START_PORT = Number(process.env.PORT) || 3005;

const publicFolder = path.join(__dirname, "public");
const ordersFile = path.join(__dirname, "orders.json");

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Website files
app.use(express.static(publicFolder));

// Read orders
function readOrders() {
    if (!fs.existsSync(ordersFile)) return [];

    try {
        return JSON.parse(
            fs.readFileSync(ordersFile, "utf8")
        );
    } catch (error) {
        return [];
    }
}

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(publicFolder, "index.html"));
});

// Admin page
app.get("/admin", (req, res) => {
    res.sendFile(path.join(publicFolder, "admin.html"));
});

// Save customer order
app.post("/api/orders", (req, res) => {
    try {
        const { items, name, phone, city, address } = req.body;

        if (
            !name || !phone || !city || !address ||
            !Array.isArray(items) || items.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please complete all details."
            });
        }

        const cleanItems = items.map(item => {
            const price = Number(item.price);
            const quantity = Number(item.quantity);

            if (
                !item.name ||
                !item.image ||
                !Number.isFinite(price) ||
                !Number.isInteger(quantity) ||
                price <= 0 ||
                quantity < 1 ||
                quantity > 100
            ) {
                throw new Error("Invalid product details");
            }

            return {
                product: String(item.name).slice(0, 150),
                image: String(item.image).slice(0, 1000),
                price,
                quantity,
                subtotal: price * quantity
            };
        });

        const total = cleanItems.reduce(
            (sum, item) => sum + item.subtotal,
            0
        );

        const orders = readOrders();

        const newOrder = {
            id: Date.now(),
            items: cleanItems,
            total,
            name: String(name).trim(),
            phone: String(phone).trim(),
            city: String(city).trim(),
            address: String(address).trim(),
            status: "Pending",
            orderDate: new Date().toLocaleString()
        };

        orders.push(newOrder);

        fs.writeFileSync(
            ordersFile,
            JSON.stringify(orders, null, 2),
            "utf8"
        );

        res.json({
            success: true,
            message: "Order received successfully",
            orderId: newOrder.id
        });

    } catch (error) {
        console.error(error);

        res.status(400).json({
            success: false,
            message: "Order could not be saved."
        });
    }
});

// Get all orders
app.get("/api/orders", (req, res) => {
    res.json(readOrders());
});

// Update order status
app.patch("/api/orders/:id", (req, res) => {
    const allowed = [
        "Pending",
        "Confirmed",
        "Dispatched",
        "Delivered",
        "Cancelled"
    ];

    if (!allowed.includes(req.body.status)) {
        return res.status(400).json({
            success: false
        });
    }

    const orders = readOrders();

    const order = orders.find(
        o => String(o.id) === req.params.id
    );

    if (!order) {
        return res.status(404).json({
            success: false,
            message: "Order not found"
        });
    }

    order.status = req.body.status;

    fs.writeFileSync(
        ordersFile,
        JSON.stringify(orders, null, 2),
        "utf8"
    );

    res.json({ success: true });
});

// Automatic port selection
function startServer(port) {
    const server = app.listen(port, () => {
        const actualPort = server.address().port;

        console.log("--------------------------------");
        console.log("ROYAL BEDSHEET STORE STARTED");
        console.log("Website: http://localhost:" + actualPort);
        console.log("Admin: http://localhost:" + actualPort + "/admin");
        console.log("--------------------------------");
    });

    server.on("error", error => {
        if (error.code === "EADDRINUSE") {
            console.log("Port " + port + " busy. Trying next port...");
            startServer(port + 1);
        } else {
            console.error("Server Error:", error);
        }
    });
}

startServer(START_PORT);
