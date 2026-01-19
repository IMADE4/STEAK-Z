document.addEventListener("DOMContentLoaded", async () => {
    
     const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    await fetchMeals();
    checkLoginStatus();
    try {
         const response = await fetch(`http://localhost:8000/last-reserved-table/${userId}`);
        if (!response.ok) throw new Error("Failed to fetch last reserved table");
        const data = await response.json();
        const tableNumberDisplay = document.getElementById('tableNumberDisplay');
        const tableNumber = document.getElementById('tableNumber');
        if (data.message) {
            tableNumberDisplay.value = data.message;
            tableNumber.value = '';
        } else {
            tableNumberDisplay.value = `Table #${data.table.num_table}`;
            tableNumber.value = data.table.id;
        }
    } catch (error) {
        console.error("Error fetching last reserved table:", error);
        alert("Failed to load table information. Please try again later.");
    }
});

let meals = []; // Store meals data

// Check if user is logged in
function checkLoginStatus() {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
    }
}

// Fetch meals from server
async function fetchMeals() {
    try {
        const response = await fetch("http://localhost:8000/meals");
        if (!response.ok) throw new Error("Failed to fetch meals");
        meals = await response.json();
        renderMenuItems(meals);
    } catch (error) {
        console.error("Error fetching meals:", error);
        alert("Failed to load menu. Please try again later.");
    }
}

// Render menu items grouped by type
function renderMenuItems(meals) {
    const menuContainer = document.getElementById('menuItems');
    menuContainer.innerHTML = ''; // Clear existing items

    // Group meals by type
    const groupedMeals = meals.reduce((acc, meal) => {
        if (!acc[meal.type]) acc[meal.type] = [];
        acc[meal.type].push(meal);
        return acc;
    }, {});

    // Define the order of sections
    const sectionOrder = ["starter", "main", "dessert", "drink"];

    // Create sections dynamically
    sectionOrder.forEach(type => {
        if (groupedMeals[type]) {
            const section = document.createElement('div');
            section.className = 'menu-section';
            section.innerHTML = `<h2>${type.charAt(0).toUpperCase() + type.slice(1)}</h2>`;
            const itemsContainer = document.createElement('div');
            itemsContainer.className = 'menu-items';

            groupedMeals[type].forEach(meal => {
                const itemElement = document.createElement('div');
                itemElement.className = 'menu-item';
                itemElement.innerHTML = `
                    <div class="item-details">
                        <h3>${meal.name}</h3>
                        <p>${meal.description}</p>
                        <div class="price">${meal.price} MAD</div>
                        <div class="quantity">
                            <button class="btn-quantity minus">-</button>
                            <input type="number" value="0" min="0" data-id="${meal.id}">
                            <button class="btn-quantity plus">+</button>
                        </div>
                    </div>
                `;
                itemsContainer.appendChild(itemElement);
            });

            section.appendChild(itemsContainer);
            menuContainer.appendChild(section);
        }
    });

    // Add event listeners for quantity buttons
    document.querySelectorAll('.btn-quantity').forEach(button => {
        button.addEventListener('click', (e) => {
            const input = e.target.parentElement.querySelector('input');
            const change = e.target.classList.contains('plus') ? 1 : -1;
            const newValue = Math.max(0, parseInt(input.value) + change);
            input.value = newValue;
            updateTotal();
        });
    });

    // Add event listener for direct input changes
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('change', updateTotal);
    });
}

function updateTotal() {
    let total = 0;
    document.querySelectorAll('input[type="number"]').forEach(input => {
        const mealId = parseInt(input.dataset.id);
        if (isNaN(mealId) || mealId === null) return; // Skip if mealId is not a number or is null
        const quantity = parseInt(input.value);
        const meal = meals.find(m => m.id === mealId);
        if (meal && quantity > 0) total += meal.price * quantity;
    });
    document.getElementById('totalPrice').textContent = total.toFixed(2);
}
// Place order
async function placeOrder() {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }

    const tableNumber = document.getElementById('tableNumber').value;
    if (!tableNumber) {
        alert('Please enter your table number');
        return;
    }

    let orderItems = [];
    document.querySelectorAll('input[type="number"]').forEach(input => {
        const quantity = parseInt(input.value);
        const mealId = parseInt(input.dataset.id);
        if (quantity > 0 && !isNaN(mealId)) {
            orderItems.push({
                id_meal: mealId,
                quantity: quantity
            });
        }
    });

    // Filter out items with id_meal as null
    orderItems = orderItems.filter(item => item.id_meal !== null);

    if (orderItems.length === 0) {
        alert('Please select at least one item');
        return;
    }
    console.log(orderItems);
    try {
        const response = await fetch("http://localhost:8000/order/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id_user: parseInt(userId),
                id_table: parseInt(tableNumber),
                meals: orderItems
            })
        });

        if (response.ok) {
            alert('Order placed successfully!');
            resetQuantities();
        } else {
            const error = await response.json();
            alert(error.message || 'Failed to place order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Failed to place order. Please try again.');
    }
}
// Reset all quantities
function resetQuantities() {
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.value = 0;
    });
    updateTotal();
    document.getElementById('tableNumber').value = '';
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}