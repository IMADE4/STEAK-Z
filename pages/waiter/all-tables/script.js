document.addEventListener("DOMContentLoaded", () => {
      const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    fetchUnassignedOrders();
});

async function fetchUnassignedOrders() {
    try {
        const response = await fetch("http://localhost:8000/orders/unassigned?statut=not_served");
        if (!response.ok) throw new Error("Failed to fetch orders");
        const orders = await response.json();
        displayOrders(orders);
    } catch (error) {
        console.error("Error fetching orders:", error);
    }
}

function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = '';
    console.log(orders);
    orders.forEach(order => {
        const totalPrice = order.details.reduce((sum, detail) => {
            return sum + (detail.meal ? parseFloat(detail.meal.price) * parseFloat(detail.quantite) : 0);
        }, 0);
        const orderElement = document.createElement('div');
        orderElement.className = 'order-item';

        const orderDetails = order.details.map(detail => `${detail.meal.name} x${detail.quantite}`).join('<br>');

        orderElement.innerHTML = `
            <div class="table-number">Table #${order.table.num_table}</div>
            <div class="order-details">
                ${orderDetails}
            </div>
            <div class="price">Total: ${totalPrice.toFixed(2)} MAD</div>
            <div class="status">Status: ${order.statut}</div>
        `;

        orderElement.addEventListener('click', () => {
            if (confirm(`Do you want to take charge of Table ${order.table.num_table}?`)) {
                assignWaiterToOrder(order.id_order);
            }
        });

        ordersList.appendChild(orderElement);
    });
}

async function assignWaiterToOrder(id_order) {
    const id_waiter = localStorage.getItem("user_id");
    if (!id_waiter) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }

    try {
        const response = await fetch(`http://localhost:8000/order/${id_order}/assign`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_waiter })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert("You have been assigned to the order successfully!");
        fetchUnassignedOrders(); // Refresh the list of unassigned orders
    } catch (error) {
        console.error("Error assigning waiter to order:", error);
        alert("Failed to assign waiter to order. Please try again.");
    }
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}