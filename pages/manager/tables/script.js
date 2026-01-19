document.addEventListener("DOMContentLoaded", () => {
    const userId = localStorage.getItem("user_id");
  if (!userId) {
      alert("Please login first!");
      window.location.href = "../../login/index.html";
      return;
  }
  fetchTables();
});

async function fetchTables() {
  try {
      const response = await fetch("http://localhost:8000/tables");
      if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
      }
      const tables = await response.json();
      populateTableList(tables);
  } catch (error) {
      console.error("Error fetching tables:", error);
  }
}

function populateTableList(tables) {
  const tbody = document.querySelector("table tbody");
  if (!tbody) {
      console.error("Table body not found");
      return;
  }

  // Preserve the first row (Add Table row)
  const addRow = document.getElementById("addRow");
  tbody.innerHTML = "";
  tbody.appendChild(addRow);

  tables.forEach(table => {
      const row = document.createElement("tr");
      row.id = `table-${table.id}`;
      row.innerHTML = `
          <td>Number : ${table.num_table}</td>
          <td>${table.places} Places</td>
<td>${parseInt(table.floor) === 0 ? "Ground Floor" : parseInt(table.floor) === 1 ? "First Floor" : parseInt(table.floor) === 2 ? "Second Floor" : table.floor + "th Floor"}</td>
          <td>${table.special ? "Special" : "Standard"}</td>
          <td>
              <button class="btn btn-edit" onclick="editTable(${table.id}, ${table.num_table}, ${table.places}, '${table.floor}', ${table.special})">Edit</button>
              <button class="btn btn-delete" onclick="deleteTable(${table.id})">Delete</button>
          </td>
      `;
      tbody.appendChild(row);
  });
}

async function addTable() {
  const tableNumber = document.getElementById("tableNumber").value;
  const places = document.getElementById("places").value;
  const floor = document.getElementById("floor").value;
  const special = document.getElementById("special").value === "special" ? 1 : 0;

  if (!tableNumber || !places || !floor) {
      document.getElementById("error").innerText = "Please fill in all fields";
      return;
  }

  const tableData = {
      num_table: parseInt(tableNumber),
      places: parseInt(places),
      floor,
      special
  };

  try {
      const response = await fetch("http://localhost:5000/table/add", {
          method: "POST",
          headers: {
              "Content-Type": "application/json"
          },
          body: JSON.stringify(tableData)
      });

      const result = await response.json();
      if (!response.ok) {
          throw new Error(result.message);
      }
      resetForm();
      fetchTables();
  } catch (error) {
      document.getElementById("error").innerText = error.message;
      console.error("Error adding table:", error);
  }
}

async function deleteTable(id) {
  try {
      const response = await fetch(`http://localhost:5000/table/${id}`, {
          method: "DELETE"
      });
      const result = await response.json();
      if (!response.ok) {
          throw new Error(result.message);
      }
      fetchTables();
  } catch (error) {
      console.error("Error deleting table:", error);
  }
}

// Edit table function
function editTable(id, num_table, places, floor, special) {
  const tableNumberInput = document.getElementById("tableNumber");
  const placesSelect = document.getElementById("places");
  const floorSelect = document.getElementById("floor");
  const specialSelect = document.getElementById("special");

  // Check if inputs exist before attempting to modify them
  if (!tableNumberInput || !placesSelect || !floorSelect || !specialSelect) {
      console.error("Form elements not found.");
      return;
  }

  // Set the form fields to the current table data
  tableNumberInput.value = num_table;
  placesSelect.value = places;
  floorSelect.value = floor;
  specialSelect.value = special ? "special" : "standard";

  const addButton = document.querySelector(".btn-add");
  addButton.innerText = "Update Table";
  addButton.onclick = async function () {
      await updateTable(id);
  };
}

// Helper functions
function getFormData() {
  return {
      num_table: parseInt(document.getElementById("tableNumber").value),
      places: parseInt(document.getElementById("places").value),
      floor: document.getElementById("floor").value,
      special: document.getElementById("special").value === "special" ? 1 : 0
  };
}

function validateForm(data) {
  let isValid = true;
  if (!data.num_table || isNaN(data.num_table)) {
      document.getElementById("tableError").innerText = "Invalid table number";
      isValid = false;
  }
  if (!data.places || isNaN(data.places)) {
      document.getElementById("placesError").innerText = "Invalid number of places";
      isValid = false;
  }
  if (!data.floor) {
      document.getElementById("floorError").innerText = "Floor is required";
      isValid = false;
  }
  return isValid;
}




async function updateTable(id) {
  const formData = getFormData();
  if (!validateForm(formData)) return;

  try {
      const response = await fetch(`http://localhost:5000/table/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
      });

      if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message);
      }

      resetForm();
      await fetchTables();
  } catch (error) {
      document.getElementById("error").innerText = error.message;
      console.error("Error updating table:", error);
  }
}

function resetForm() {
  // document.getElementById("tableId").value = "";
  document.getElementById("tableNumber").value = "";
  document.getElementById("places").value = "";
  document.getElementById("floor").value = "";
  document.getElementById("special").checked = false;
  document.getElementById("error").innerText = "";
}

// Logout function
function logout() {
  localStorage.removeItem("user_id");
  localStorage.removeItem("id_type");

  window.location.href = "../../login/index.html";
}
