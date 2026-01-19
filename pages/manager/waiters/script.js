
document.addEventListener("DOMContentLoaded", () => {
      const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    fetchUsers();
});

async function fetchUsers() {
    try {
        const response = await fetch("http://localhost:8000/waiters");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const users = await response.json();
        populateUserList(users);
    } catch (error) {
        console.error("Error fetching users:", error);
    }
}

function populateUserList(users) {
    const tbody = document.querySelector("table tbody");
    if (!tbody) {
        console.error("Table body not found");
        return;
    }

    // Keep the first row (input fields) and clear existing data
    const addRow = document.getElementById("addRow");
    tbody.innerHTML = "";
    tbody.appendChild(addRow);

    users.forEach(user => {
        const row = document.createElement("tr");
        row.id = `user-${user.id}`;
        row.innerHTML = `
            <td>${user.firstName}</td>
            <td>${user.lastName}</td>
            <td>${user.email}</td>
            <td>${user.password}</td>
            <td>
                <button class="btn btn-edit" onclick="editWaiter(${user.id})">Edit</button>
                <button class="btn btn-delete" onclick="deleteWaiter(${user.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function addWaiter() {
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!firstName || !lastName || !email || !password) {
        document.getElementById("error").innerText = "Please fill in all fields";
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

        document.getElementById("error").innerText = "";
        document.getElementById("firstName").value = "";
        document.getElementById("lastName").value = "";
        document.getElementById("email").value = "";
        document.getElementById("password").value = "";

        fetchUsers();
    } catch (error) {
        document.getElementById("error").innerText = error.message;
        console.error("Error adding user:", error);
    }
}

async function deleteWaiter(id) {
    try {
        const response = await fetch(`http://localhost:8000/waiter/${id}`, {
            method: "DELETE"
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.message);
        }
        fetchUsers();
    } catch (error) {
        console.error("Error deleting user:", error);
    }
}

async function editWaiter(id) {
    const row = document.getElementById(`user-${id}`);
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
            <button class="btn btn-save" onclick="saveWaiter(${id})">Save</button>
            <button class="btn btn-cancel" onclick="fetchUsers()">Cancel</button>
        </td>
    `;
}

async function saveWaiter(id) {
    const firstName = document.getElementById("editFirstName").value;
    const lastName = document.getElementById("editLastName").value;
    const email = document.getElementById("editEmail").value;
    const password = document.getElementById("editPassword").value;

    try {
        const response = await fetch(`http://localhost:8000/waiter/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message);
        }

        fetchUsers();
    } catch (error) {
        console.error("Error updating user:", error);
    }
}

async function editWaiter(id) {
    const row = document.getElementById(`user-${id}`);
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
            <button class="btn btn-save" onclick="saveWaiter(${id})">Save</button>
            <button class="btn btn-cancel" onclick="fetchUsers()">Cancel</button>
        </td>
    `;
}

async function saveWaiter(id) {
    const firstName = document.getElementById("editFirstName").value;
    const lastName = document.getElementById("editLastName").value;
    const email = document.getElementById("editEmail").value;
    const password = document.getElementById("editPassword").value;

    try {
        const response = await fetch(`http://localhost:8000/waiter/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ firstName, lastName, email, password })
        });

        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.message);
        }

        fetchUsers();
    } catch (error) {
        console.error("Error updating user:", error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}