// Fetch orders with id_user and statut not_served
async function fetchOrders() {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }

    try {
       const notServedResponse = await fetch(`http://localhost:8000/orders?user_id=${userId}&statut=not_served`);
        if (!notServedResponse.ok) throw new Error("Failed to fetch not served orders");
        const notServedOrders = await notServedResponse.json();

        const servingResponse = await fetch(`http://localhost:8000/orders?user_id=${userId}&statut=serving`);
        if (!servingResponse.ok) throw new Error("Failed to fetch serving orders");
        const servingOrders = await servingResponse.json();

        const orders = [...notServedOrders, ...servingOrders];
        renderOrders(orders);
    } catch (error) {
        console.error("Error fetching orders:", error);
        alert("Failed to load orders. Please try again later.");
    }
}


// Render orders
function renderOrders(orders) {
    const ordersContainer = document.getElementById('ordersContainer');
    if (!ordersContainer) {
        console.error("Error: ordersContainer element not found");
        return;
    }
    ordersContainer.innerHTML = ''; // Clear existing orders

    orders.forEach(order => {
        const totalPrice = order.details.reduce((sum, detail) => {
            return sum + (detail.meal ? detail.meal.price * detail.quantite : 0);
        }, 0);
        const orderElement = document.createElement('div');
        orderElement.className = 'order-item';
        orderElement.innerHTML = `
            <h3>Order #${order.id_order}</h3>
            <p>Table: ${order.table ? order.table.num_table : 'Unknown'}</p>
            <p>Status: ${order.statut}</p>
            <ul>
                ${order.details.map(detail => `<li>${detail.meal ? detail.meal.name : 'Unknown'} x ${detail.quantite}</li>`).join('')}
            </ul>
            <p class="total-price">Total Price: ${totalPrice.toFixed(2)} MAD</p>

        `;
        ordersContainer.appendChild(orderElement);
    });
}
// Call fetchOrders when the page loads
document.addEventListener("DOMContentLoaded", fetchOrders);
// Logout function
function logout() {
    localStorage.removeItem("user_id");
    window.location.href = "../../login/index.html";
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}