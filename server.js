const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 8000;

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, ".")));

const usersFile = path.join(__dirname, "data", "users.json");

// Function to read users from JSON file
const readUsers = () => {
    if (!fs.existsSync(usersFile)) return [];
    const data = fs.readFileSync(usersFile);
    return JSON.parse(data);
};
// LOGIN API
app.post("/login", (req, res) => {
    const { email, password } = req.body;
    const users = readUsers();

    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ message: "Invalid email or password." });
    }

    // Send only necessary user info to frontend
    res.json({
        message: "Login successful",
        id: user.id, // Ensure `id` exists in `users.json`
        id_type: user.id_type
    });
});




// ---------------


// Write Users
const writeUsers = (users) => {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 4));
};

// REGISTER API
app.post("/register", (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    const users = readUsers();

    // Check if user already exists
    if (users.some(user => user.email === email)) {
        return res.status(400).json({ message: "Email already registered" });
    }

    // Assign ID and default role (e.g., Customer)
    const newUser = {
        id: users.length + 1,
        firstName,
        lastName,
        email,
        password,
        id_type: 3 // Default to Customer
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json({ message: "User registered successfully" });
});

// GET user by ID
app.get("/users/:id", (req, res) => {
    const userId = parseInt(req.params.id);
    const users = readUsers();
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
});

// PUT update user by ID
app.put("/users/:id", (req, res) => {
    const userId = parseInt(req.params.id);
    const { firstName, lastName, email, password } = req.body;
    const users = readUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        return res.status(404).json({ error: "User not found" });
    }

    users[userIndex] = { ...users[userIndex], firstName, lastName, email, password };
    writeUsers(users);

    res.json(users[userIndex]);
});


// meals
const mealsFile = path.join(__dirname, "data", "meals.json");

// Function to read meals from JSON file
const readMeals = () => {
    if (!fs.existsSync(mealsFile)) return [];
    const data = fs.readFileSync(mealsFile);
    return JSON.parse(data);
};

// Function to write meals to JSON file
const writeMeals = (meals) => {
    fs.writeFileSync(mealsFile, JSON.stringify(meals, null, 4));
};
app.post("/meal/add", (req, res) => {
    const { name, description, type, price } = req.body;
    const meals = readMeals(); // Read meals from meals.json

    // Validate input
    if (!name || !description || !type || !price) {
        return res.status(400).json({ message: "All fields are required" });
    }

    // Create new meal
    const newMeal = {
        id: meals.length + 1, // Auto-increment ID
        name,
        description,
        type,
        price: parseFloat(price) // Ensure price is a number
    };

    meals.push(newMeal); // Add the new meal to the list
    writeMeals(meals); // Save the updated list to meals.json

    res.status(201).json({ message: "Meal added successfully", meal: newMeal });
});

// Get all meals
app.get("/meals", (req, res) => {
   const meals = readMeals();
   res.json(meals);
});

// Edit meal
app.put("/meal/:id", (req, res) => {
   const { id } = req.params;
   const { name, description, type, price } = req.body;
   const meals = readMeals();
   
   const mealIndex = meals.findIndex(m => m.id === parseInt(id));
   if (mealIndex === -1) {
       return res.status(404).json({ message: "Meal not found" });
   }
   
   meals[mealIndex] = {
       ...meals[mealIndex],
       name,
       description, 
       type,
       price
   };

   writeMeals(meals);
   res.json({ message: "Meal updated successfully" });
});

// Delete meal
app.delete("/meal/:id", (req, res) => {
   const { id } = req.params;
   const meals = readMeals();
   
   const filteredMeals = meals.filter(m => m.id !== parseInt(id));
   
   if (filteredMeals.length === meals.length) {
       return res.status(404).json({ message: "Meal not found" });
   }

   writeMeals(filteredMeals);
   res.json({ message: "Meal deleted successfully" });
});



// --------------------------
const tablesFile = path.join(__dirname, "data", "tables.json");
const writeTables = (tables) => {
    fs.writeFileSync(tablesFile, JSON.stringify(tables, null, 4));
};
// Add table

// Function to read meals from JSON file
const readTables = () => {
    if (!fs.existsSync(tablesFile)) return [];
    const data = fs.readFileSync(tablesFile);
    return JSON.parse(data);
};


app.post("/table/add", (req, res) => {
   const { num_table, places, floor, special } = req.body;
   const tables = readTables();

   // Validate special is 0 or 1
   if (![0,1].includes(special)) {
       return res.status(400).json({ message: "Special must be 0 or 1" });
   }

   // Check unique num_table
   if (tables.some(t => t.num_table === num_table)) {
       return res.status(400).json({ message: "Table number already exists" });
   }

   const newTable = {
       id: tables.length + 1,
       num_table,
       places,
       floor, 
       special
   };

   tables.push(newTable);
   writeTables(tables);
   res.status(201).json({ message: "Table added successfully" });
});

// Get all tables
app.get("/tables", (req, res) => {
   const tables = readTables();
   res.json(tables);
});

// Edit table 
app.put("/table/:id", (req, res) => {
   const { id } = req.params;
   const { num_table, places, floor, special } = req.body;
   const tables = readTables();

   if (![0,1].includes(special)) {
       return res.status(400).json({ message: "Special must be 0 or 1" });
   }

   const tableIndex = tables.findIndex(t => t.id === parseInt(id));
   if (tableIndex === -1) {
       return res.status(404).json({ message: "Table not found" });
   }

   // Check if new num_table conflicts with existing tables
   if (tables.some(t => t.num_table === num_table && t.id !== parseInt(id))) {
       return res.status(400).json({ message: "Table number already exists" });
   }

   tables[tableIndex] = {
       ...tables[tableIndex],
       num_table,
       places,
       floor,
       special
   };

   writeTables(tables);
   res.json({ message: "Table updated successfully" });
});

// Delete table
app.delete("/table/:id", (req, res) => {
   const { id } = req.params;
   const tables = readTables();
   
   const filteredTables = tables.filter(t => t.id !== parseInt(id));
   
   if (filteredTables.length === tables.length) {
       return res.status(404).json({ message: "Table not found" });
   }

   writeTables(filteredTables);
   res.json({ message: "Table deleted successfully" });
});



const reservationsFile = path.join(__dirname, "data", "reservations.json");

const readReservations = () => {
    if (!fs.existsSync(reservationsFile)) return [];
    return JSON.parse(fs.readFileSync(reservationsFile));
};

// GET last reserved table for a user if the date and time are before now
app.get("/last-reserved-table/:user_id", (req, res) => {
    const userId = req.params.user_id;
    const reservations = readReservations();
    const tables = readTables();
    console.log(reservations);
    const userReservations = reservations.filter(r => r.id_user === userId);

    if (userReservations.length === 0) {
        return res.json({ message: "No reservations found" });
    }

    const lastReservation = userReservations[userReservations.length - 1];
    const table = tables.find(t => t.id === parseInt(lastReservation.id_table));

    if (!table) {
        return res.status(404).json({ message: "Table not found" });
    }

    res.json({ ...lastReservation, table });
});
// -------------------------------------------------------------------------------------


const writeReservations = (reservations) => {
    fs.writeFileSync(reservationsFile, JSON.stringify(reservations, null, 4));
};
// Create reservation
app.post("/reservation/add", async (req, res) => {
   const { id_user, id_table, date, heure_debut, heure_fin } = req.body;
   const reservations = readReservations();
   const tables = readTables();
   // Check if table existe s
//    const table = tables.find(t => t.id === int(id_table));
//    if (!table) {
//        return res.status(404).json({ message: "Table not found" });
//    }
   // Check for time conflicts
   const hasConflict = reservations.some(r => 
       r.id_table === id_table && 
       r.date === date &&
       ((r.heure_debut <= heure_debut && heure_debut < r.heure_fin) ||
        (r.heure_debut < heure_fin && heure_fin <= r.heure_fin))
   );
   if (hasConflict) {
       return res.status(400).json({ message: "Table already reserved for this time " });
   }
   const newReservation = {
       id_reservation: reservations.length + 1,
       id_user,
       id_table,
       date,
       heure_debut,
       heure_fin
   };
   reservations.push(newReservation);
   writeReservations(reservations);
   res.status(201).json({ message: "Reservation created successfully" });
});

// Get all reservations
app.get("/reservations", (req, res) => {
   const reservations = readReservations();
   res.json(reservations);
});

// Get reservations by user ID
app.get("/reservations/user/:id_user", (req, res) => {
   const { id_user } = req.params;
   const reservations = readReservations();
   const userReservations = reservations.filter(r => r.id_user === parseInt(id_user));
   res.json(userReservations);
});
// -----------------------------------------------------------------------------------------------
const ordersFile = path.join(__dirname, "data", "orders.json");
const writeOrders = (orders) => {
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 4));
};
const detailsordersFile = path.join(__dirname, "data", "details_order.json");
const writeOrderDetails = (details) => {
    fs.writeFileSync(detailsordersFile, JSON.stringify(details, null, 4));
};
const readOrders = () => {
    if (!fs.existsSync(ordersFile)) return [];
    const data = fs.readFileSync(ordersFile);
    return JSON.parse(data);
};

// app.get("/orders", (req, res) => {
//     const id_user = req.query.user_id; // Get id_user from query parameters
//     const status = req.query.statut; // Get status from query parameters
//     const orders = readOrders();
//     const details = readOrderDetails();

//     const customerOrders = orders
//         .filter(o => o.id_user === parseInt(id_user) && o.statut === status)
//         .map(order => ({
//             ...order,
//             details: details.filter(d => d.id_order === order.id_order)
//         }));

//     res.json(customerOrders);
// });

app.get("/orders", (req, res) => {
    const id_user = req.query.user_id; // Get id_user from query parameters
    const status = req.query.statut; // Get status from query parameters
    const orders = readOrders();
    const details = readOrderDetails();
    const meals = readMeals();
    const tables = readTables();

    const customerOrders = orders
        .filter(o => o.id_user === parseInt(id_user) && o.statut === status)
        .map(order => ({
            ...order,
            details: details
                .filter(d => d.id_order === order.id_order)
                .map(detail => ({
                    ...detail,
                    meal: meals.find(m => m.id === detail.id_meal)
                })),
            table: tables.find(t => t.id === order.id_table)
        }));

    res.json(customerOrders);
});

const readOrderDetails = () => {
    if (!fs.existsSync(detailsordersFile)) return [];
    const data = fs.readFileSync(detailsordersFile);
    return JSON.parse(data);
};
// Create order and order details
app.post("/order/add", async (req, res) => {
   const { id_user, id_table, meals } = req.body;
   const orders = readOrders();
   const details = readOrderDetails();
//    const reservations = readReservations();

   // Check if table is reserved by this customer
//    const hasReservation = reservations.some(r => 
//        r.id_table === id_table && 
//        r.id_user === id_user
//    );

//    if (!hasReservation) {
//        return res.status(400).json({ message: "Table not reserved by this customer" });
//    }

   // Create order
   const newOrder = {
       id_order: orders.length + 1,
       id_user,
       id_table,
       id_waiter: null,
       statut: 'not_served'
   };
   orders.push(newOrder);
   writeOrders(orders);

   // Create order details
   const orderDetails = meals.map(meal => ({
       id: details.length + 1,
       id_order: newOrder.id_order,
       id_meal: meal.id_meal,
       quantite: meal.quantity
   }));
   
   details.push(...orderDetails);
   writeOrderDetails(details);

   res.status(201).json({ message: "Order created successfully" });
});

// Get unassigned orders with details
app.get("/orders/unassigned", (req, res) => {
    const status = req.query.statut; // Get status from query parameters
    const orders = readOrders();
    const details = readOrderDetails();
    const meals = readMeals();
    const tables = readTables();

    const customerOrders = orders
        .filter(o => o.statut === status)
        .map(order => ({
            ...order,
            details: details
                .filter(d => d.id_order === order.id_order)
                .map(detail => ({
                    ...detail,
                    meal: meals.find(m => m.id === detail.id_meal)
                })),
            table: tables.find(t => t.id === order.id_table)
        }));

    res.json(customerOrders);
});

// Get unassigned orders with details
app.get("/orders/assigned", (req, res) => {
    const status = req.query.statut; // Get status from query parameters
    const waiter = req.query.waiter;
    console.log("ok",waiter);
    const orders = readOrders();
    const details = readOrderDetails();
    const meals = readMeals();
    const tables = readTables();
    console.log(orders);
    const customerOrders = orders
        .filter(o => o.statut === status && o.id_waiter===waiter)
        .map(order => ({
            ...order,
            details: details
                .filter(d => d.id_order === order.id_order)
                .map(detail => ({
                    ...detail,
                    meal: meals.find(m => m.id === detail.id_meal)
                })),
            table: tables.find(t => t.id === order.id_table)
        }));
    console.log(customerOrders);

    res.json(customerOrders);
});
// Get orders by waiter ID
app.get("/orders/waiter/:id_waiter", (req, res) => {
   const { id_waiter } = req.params;
   const orders = readOrders();
   const details = readOrderDetails();

   const waiterOrders = orders
       .filter(o => o.id_waiter === parseInt(id_waiter))
       .map(order => ({
           ...order,
           details: details.filter(d => d.id_order === order.id_order)
       }));

   res.json(waiterOrders);
});

// Assign waiter and update status
app.put("/order/:id_order/assign", (req, res) => {
   const { id_order } = req.params;
   const { id_waiter } = req.body;
   const orders = readOrders();

   const orderIndex = orders.findIndex(o => o.id_order === parseInt(id_order));
   if (orderIndex === -1) {
       return res.status(404).json({ message: "Order not found" });
   }

   orders[orderIndex] = {
       ...orders[orderIndex],
       id_waiter,
       statut: 'serving'
   };

   writeOrders(orders);
   res.json({ message: "Waiter assigned successfully" });
});

// Update order status to served
app.put("/order/:id_order/status", (req, res) => {
   const { id_order } = req.params;
   const orders = readOrders();

   const orderIndex = orders.findIndex(o => o.id_order === parseInt(id_order));
   if (orderIndex === -1) {
       return res.status(404).json({ message: "Order not found" });
   }

   orders[orderIndex] = {
       ...orders[orderIndex],
       statut: 'served'
   };

   writeOrders(orders);
   res.json({ message: "Order status updated to served" });
});








// ADMIN PART
// manager-part 
// Get all managers
app.get("/managers", (req, res) => {
    const users = readUsers();
    const managers = users.filter(user => user.id_type === 1);
    res.json(managers);
});

// Register a new manager
app.post("/manager/add", (req, res) => {     const { firstName, lastName, email, password } = req.body;
    const users = readUsers();

    // Check if user already exists
    if (users.some(user => user.email === email)) {
        return res.status(400).json({ message: "Email already registered" });
    }

    // Assign ID and default role (e.g., Manager)
    const newUser = {
        id: users.length + 1,
        firstName,
        lastName,
        email,
        password,
        id_type: 1 // Default to Manager
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json({ message: "User registered successfully" });
});

// Delete a manager
app.delete("/manager/:id", (req, res) => {
    const { id } = req.params;
    let users = readUsers();

    const userIndex = users.findIndex(u => u.id === parseInt(id));
    if (userIndex === -1) {
        return res.status(404).json({ message: "Manager not found" });
    }

    users.splice(userIndex, 1);
    writeUsers(users);

    res.json({ message: "Manager deleted successfully" });
});


app.put('/manager/:id', async (req, res) => {
    const id = req.params.id;
    const { firstName, lastName, email, password } = req.body;

   const users = readUsers();
   
   const userIndex = users.findIndex(m => m.id === parseInt(id));
   if (userIndex === -1) {
       return res.status(404).json({ message: "User not found" });
   }
   
   users[userIndex] = {
       ...users[userIndex],
       firstName,
       lastName, 
       email,
       password,
       id_type:1
   };

   writeUsers(users);
   res.json({ message: "User updated successfully" });
});


// waiters-part 

// Get all waiters
app.get("/waiters", (req, res) => {
    const users = readUsers();
    const waiters = users.filter(user => user.id_type === 2);
    res.json(waiters);
});

// Register a new waiter
app.post("/waiter/add", (req, res) => {     const { firstName, lastName, email, password } = req.body;
    const users = readUsers();

    // Check if user already exists
    if (users.some(user => user.email === email)) {
        return res.status(400).json({ message: "Email already registered" });
    }

    // Assign ID and default role (e.g., Customer)
    const newUser = {
        id: users.length + 1,
        firstName,
        lastName,
        email,
        password,
        id_type: 2 // Default to Customer
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json({ message: "User registered successfully" });
});

// Delete a waiter
app.delete("/waiter/:id", (req, res) => {
    const { id } = req.params;
    let users = readUsers();

    const userIndex = users.findIndex(u => u.id === parseInt(id));
    if (userIndex === -1) {
        return res.status(404).json({ message: "Waiter not found" });
    }

    users.splice(userIndex, 1);
    writeUsers(users);

    res.json({ message: "Waiter deleted successfully" });
});


app.put('/waiter/:id', async (req, res) => {
    const id = req.params.id;
    const { firstName, lastName, email, password } = req.body;

   const users = readUsers();
   
   const userIndex = users.findIndex(m => m.id === parseInt(id));
   if (userIndex === -1) {
       return res.status(404).json({ message: "User not found" });
   }
   
   users[userIndex] = {
       ...users[userIndex],
       firstName,
       lastName, 
       email,
       password,
       id_type:2
   };

   writeUsers(users);
   res.json({ message: "User updated successfully" });
});

// customers-part



// Get all customers
app.get("/customers", (req, res) => {
    const users = readUsers();
    const customers = users.filter(user => user.id_type === 3);
    res.json(customers);
});

// Register a new customer
app.post("/customer/add", (req, res) => {     const { firstName, lastName, email, password } = req.body;
    const users = readUsers();

    // Check if user already exists
    if (users.some(user => user.email === email)) {
        return res.status(400).json({ message: "Email already registered" });
    }

    // Assign ID and default role (e.g., Customer)
    const newUser = {
        id: users.length + 1,
        firstName,
        lastName,
        email,
        password,
        id_type: 3 // Default to Customer
    };

    users.push(newUser);
    writeUsers(users);

    res.status(201).json({ message: "User registered successfully" });
});

// Delete a customer
app.delete("/customer/:id", (req, res) => {
    const { id } = req.params;
    let users = readUsers();

    const userIndex = users.findIndex(u => u.id === parseInt(id));
    if (userIndex === -1) {
        return res.status(404).json({ message: "Customer not found" });
    }

    users.splice(userIndex, 1);
    writeUsers(users);

    res.json({ message: "Customer deleted successfully" });
});


app.put('/customer/:id', async (req, res) => {
    const id = req.params.id;
    const { firstName, lastName, email, password } = req.body;

   const users = readUsers();
   
   const userIndex = users.findIndex(m => m.id === parseInt(id));
   if (userIndex === -1) {
       return res.status(404).json({ message: "User not found" });
   }
   
   users[userIndex] = {
       ...users[userIndex],
       firstName,
       lastName, 
       email,
       password,
       id_type:3
   };

   writeUsers(users);
   res.json({ message: "User updated successfully" });
});

// Start Server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
