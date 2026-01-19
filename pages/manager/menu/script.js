document.addEventListener("DOMContentLoaded", () => {
     const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    fetchMeals();
});

async function fetchMeals() {
    try {
        const response = await fetch("http://localhost:8000/meals");
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const meals = await response.json();
        populateMealList(meals);
    } catch (error) {
        console.error("Error fetching meals:", error);
        document.getElementById("error").innerText = "Failed to load meals.";
    }
}

function populateMealList(meals) {
    const tbody = document.querySelector("table tbody");
    if (!tbody) return console.error("Table body not found");

    const addRow = document.getElementById("addRow");
    tbody.innerHTML = "";
    tbody.appendChild(addRow);

    meals.forEach(meal => {
        const row = document.createElement("tr");
        row.id = `meal-${meal.id}`;
        row.innerHTML = `
            <td>${meal.name}</td>
            <td>${meal.description}</td>
            <td>${meal.type}</td>
            <td>${meal.price.toFixed(2)}</td>
            <td>
                <button class="btn btn-edit" onclick="editMeal(${meal.id}, '${meal.name}', '${meal.description}', '${meal.type}', ${meal.price})">Edit</button>
                <button class="btn btn-delete" onclick="deleteMeal(${meal.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function addMeal() {
    const mealName = document.getElementById("mealName").value;
    const description = document.getElementById("description").value;
    const type = document.getElementById("type").value;
    const price = document.getElementById("price").value;

    if (!mealName || !description || !type || !price) {
        document.getElementById("error").innerText = "Please fill in all fields.";
        return;
    }

    const mealData = { name: mealName, description, type, price: parseFloat(price) };

    try {
        const response = await fetch("http://localhost:8000/meal/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(mealData)
        });

        if (!response.ok) throw new Error((await response.json()).message);
        
        resetForm();
        fetchMeals();
    } catch (error) {
        document.getElementById("error").innerText = error.message;
        console.error("Error adding meal:", error);
    }
}

async function deleteMeal(id) {
    try {
        const response = await fetch(`http://localhost:8000/meal/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error((await response.json()).message);

        fetchMeals();
    } catch (error) {
        console.error("Error deleting meal:", error);
    }
}

function editMeal(id, name, description, type, price) {
    document.getElementById("mealName").value = name;
    document.getElementById("description").value = description;
    document.getElementById("type").value = type;
    document.getElementById("price").value = price;

    const addButton = document.querySelector(".btn-add");
    addButton.innerText = "Update Meal";
    addButton.onclick = async function () {
        await updateMeal(id);
    };
}

async function updateMeal(id) {
    const mealName = document.getElementById("mealName").value;
    const description = document.getElementById("description").value;
    const type = document.getElementById("type").value;
    const price = document.getElementById("price").value;

    if (!mealName || !description || !type || !price) {
        document.getElementById("error").innerText = "Please fill in all fields.";
        return;
    }

    const mealData = { name: mealName, description, type, price: parseFloat(price) };

    try {
        const response = await fetch(`http://localhost:8000/meal/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(mealData)
        });

        if (!response.ok) throw new Error((await response.json()).message);

        resetForm();
        fetchMeals();
    } catch (error) {
        document.getElementById("error").innerText = error.message;
        console.error("Error updating meal:", error);
    }
}

function resetForm() {
    document.getElementById("mealName").value = "";
    document.getElementById("description").value = "";
    document.getElementById("type").value = "";
    document.getElementById("price").value = "";

    const addButton = document.querySelector(".btn-add");
    addButton.innerText = "Add Meal";
    addButton.onclick = addMeal;
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}