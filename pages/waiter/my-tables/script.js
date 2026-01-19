document.addEventListener("DOMContentLoaded", () => {
      const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    fetchAssignedOrders();
});

async function fetchAssignedOrders() {
    const id_waiter=localStorage.getItem("user_id");
    try {
        const response = await fetch(`http://localhost:8000/orders/assigned?statut=serving&waiter=${id_waiter}`);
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
            if (confirm(`Do you want to mark table ${order.table.num_table} served?`)) {
                markServed(order.id_order);
            }
        });

        ordersList.appendChild(orderElement);
    });
}


async function markServed(id_order) {
    try {
        const response = await fetch(`http://localhost:8000/order/${id_order}/status`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
        }

        alert("Order status updated to served!");
        fetchAssignedOrders(); // Refresh the list of unassigned orders
    } catch (error) {
        console.error("Error updating order status:", error);
        alert("Failed to update order status. Please try again.");
    }
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}