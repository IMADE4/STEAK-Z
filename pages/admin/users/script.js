document.addEventListener("DOMContentLoaded", () => {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    fetchCustomers();
    fetchManagers();
    fetchWaiters();
});

// Fetch and populate customers
async function fetchCustomers() {
    try {
        const response = await fetch("http://localhost:8000/customers");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const customers = await response.json();
        populateTable("customersTable", customers, "customer");
    } catch (error) {
        console.error("Error fetching customers:", error);
    }
}

// Fetch and populate managers
async function fetchManagers() {
    try {
        const response = await fetch("http://localhost:8000/managers");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const managers = await response.json();
        populateTable("managersTable", managers, "manager");
    } catch (error) {
        console.error("Error fetching managers:", error);
    }
}

// Fetch and populate waiters
async function fetchWaiters() {
    try {
        const response = await fetch("http://localhost:8000/waiters");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const waiters = await response.json();
        populateTable("waitersTable", waiters, "waiter");
    } catch (error) {
        console.error("Error fetching waiters:", error);
    }
}

// Generic function to populate a table
function populateTable(tableId, users, userType) {
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) {
        console.error("Table body not found");
        return;
    }

    // Keep the first row (input fields) and clear existing data
    const addRow = document.getElementById(`add${userType.charAt(0).toUpperCase() + userType.slice(1)}Row`);
    tbody.innerHTML = "";
    tbody.appendChild(addRow);

    users.forEach(user => {
        const row = document.createElement("tr");
        row.id = `${userType}-${user.id}`;
        row.innerHTML = `
            <td>${user.firstName}</td>
            <td>${user.lastName}</td>
            <td>${user.email}</td>
            <td>${user.password}</td>
            <td>
                <button class="btn btn-edit" onclick="editUser('${userType}', ${user.id})">Edit</button>
                <button class="btn btn-delete" onclick="deleteUser('${userType}', ${user.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Add a new customer
async function addCustomer() {
    const firstName = document.getElementById("customerFirstName").value.trim();
    const lastName = document.getElementById("customerLastName").value.trim();
    const email = document.getElementById("customerEmail").value.trim();
    const password = document.getElementById("customerPassword").value.trim();

    if (!firstName || !lastName || !email || !password) {
        document.getElementById("customerError").innerText = "Please fill in all fields";
        return;
    }

    try {
        const response = await fetch("http://localhost:8000/customer/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message);
        }

        document.getElementById("customerError").innerText = "";
        document.getElementById("customerFirstName").value = "";
        document.getElementById("customerLastName").value = "";
        document.getElementById("customerEmail").value = "";
        document.getElementById("customerPassword").value = "";

        fetchCustomers();
    } catch (error) {
        document.getElementById("customerError").innerText = error.message;
        console.error("Error adding customer:", error);
    }
}

// Add a new manager
async function addManager() {
    const firstName = document.getElementById("managerFirstName").value.trim();
    const lastName = document.getElementById("managerLastName").value.trim();
    const email = document.getElementById("managerEmail").value.trim();
    const password = document.getElementById("managerPassword").value.trim();

    if (!firstName || !lastName || !email || !password) {
        document.getElementById("managerError").innerText = "Please fill in all fields";
        return;
    }

    try {
        const response = await fetch("http://localhost:8000/manager/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message);
        }

        document.getElementById("managerError").innerText = "";
        document.getElementById("managerFirstName").value = "";
        document.getElementById("managerLastName").value = "";
        document.getElementById("managerEmail").value = "";
        document.getElementById("managerPassword").value = "";

        fetchManagers();
    } catch (error) {
        document.getElementById("managerError").innerText = error.message;
        console.error("Error adding manager:", error);
    }
}

// Add a new waiter
async function addWaiter() {
    const firstName = document.getElementById("waiterFirstName").value.trim();
    const lastName = document.getElementById("waiterLastName").value.trim();
    const email = document.getElementById("waiterEmail").value.trim();
    const password = document.getElementById("waiterPassword").value.trim();

    if (!firstName || !lastName || !email || !password) {
        document.getElementById("waiterError").innerText = "Please fill in all fields";
        return;
    }

    try {
        const response = await fetch("http://localhost:8000/waiter/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message);
        }

        document.getElementById("waiterError").innerText = "";
        document.getElementById("waiterFirstName").value = "";
        document.getElementById("waiterLastName").value = "";
        document.getElementById("waiterEmail").value = "";
        document.getElementById("waiterPassword").value = "";

        fetchWaiters();
    } catch (error) {
        document.getElementById("waiterError").innerText = error.message;
        console.error("Error adding waiter:", error);
    }
}

// Generic delete function
async function deleteUser(userType, id) {
    try {
        const response = await fetch(`http://localhost:8000/${userType}/${id}`, {
            method: "DELETE"
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message);
        }
        if (userType === "customer") fetchCustomers();
        else if (userType === "manager") fetchManagers();
        else if (userType === "waiter") fetchWaiters();
    } catch (error) {
        console.error(`Error deleting ${userType}:`, error);
    }
}

// Generic edit function
async function editUser(userType, id) {
    const row = document.getElementById(`${userType}-${id}`);
    if (!row) return;

    const firstName = row.children[0].innerText;
    const lastName = row.children[1].innerText;
    const email = row.children[2].innerText;
    const password = row.children[3].innerText;

    row.innerHTML = `
        <td><input type="text" id="editFirstName" value="${firstName}"></td>
        <td><input type="text" id="editLastName" value="${lastName}"></td>
        <td><input type="email" id="editEmail" value="${email}"></td>
        <td><input type="password" id="editPassword" value="${password}"></td>
        <td>
            <button class="btn btn-save" onclick="saveUser('${userType}', ${id})">Save</button>
            <button class="btn btn-cancel" onclick="fetch${userType.charAt(0).toUpperCase() + userType.slice(1)}s()">Cancel</button>
        </td>
    `;
}

// Generic save function
async function saveUser(userType, id) {
    const firstName = document.getElementById("editFirstName").value;
    const lastName = document.getElementById("editLastName").value;
    const email = document.getElementById("editEmail").value;
    const password = document.getElementById("editPassword").value;

    try {
        const response = await fetch(`http://localhost:8000/${userType}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message);
        }

        if (userType === "customer") fetchCustomers();
        else if (userType === "manager") fetchManagers();
        else if (userType === "waiter") fetchWaiters();
    } catch (error) {
        console.error(`Error updating ${userType}:`, error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}