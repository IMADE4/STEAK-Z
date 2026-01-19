document.addEventListener("DOMContentLoaded", () => {
      const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }
    populateDateOptions();
    populateTimeOptions();
    updateAvailableTables();
});

function populateDateOptions() {
    const dateSelect = document.getElementById('date');
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(today.getDate() + i);
        const option = document.createElement('option');
        option.value = date.toISOString().split('T')[0];
        option.textContent = date.toLocaleDateString();
        dateSelect.appendChild(option);
    }
}

function populateTimeOptions() {
    const timeFromSelect = document.getElementById('timeFrom');
    const timeToSelect = document.getElementById('timeTo');
    
    for (let i = 12; i < 22; i++) {
        const optionFrom = document.createElement('option');
        optionFrom.value = `${i}:00`;
        optionFrom.textContent = `${i}:00`;
        timeFromSelect.appendChild(optionFrom);

        const optionTo = document.createElement('option');
        optionTo.value = `${i + 1}:00`;
        optionTo.textContent = `${i + 1}:00`;
        timeToSelect.appendChild(optionTo);
    }
}

async function fetchTables() {
    try {
        const response = await fetch("http://localhost:8000/tables");
        if (!response.ok) throw new Error("Failed to fetch tables");
        return await response.json();
    } catch (error) {
        console.error("Error fetching tables:", error);
        return [];
    }
}

async function updateAvailableTables() {
    const places = document.getElementById('places').value;
    const floor = document.getElementById('floor').value;
    const special = document.getElementById('special').value;
    
    const availableTablesSelect = document.getElementById('availableTables');
    availableTablesSelect.innerHTML = '<option value="" disabled selected>-- select --</option>';

    const tables = await fetchTables();
    const filteredTables = tables.filter(table =>
        (!places || table.places == places) &&
        (!floor || table.floor == floor) &&
        (!special || table.special == special)
    );

    filteredTables.forEach(table => {
        const option = document.createElement('option');
        option.value = table.id;
        option.textContent = `Table ${table.num_table} - ${table.places} places, Floor: ${table.floor === 0 ? 'Ground floor' : table.floor === 1 ? 'First floor' : table.floor === 2 ? 'Second floor' : `${table.floor}th floor`}, ${table.special === 0 ? 'Standard' : 'Special Seats'}`;
        availableTablesSelect.appendChild(option);
    });
}

async function makeReservation() {
    //    const { id_user, id_table, date, heure_debut, heure_fin } = req.body;

    const reservation = {
        id_user: localStorage.getItem('user_id'),
        id_table: document.getElementById('availableTables').value,
        date: document.getElementById('date').value,
        heure_debut: document.getElementById('timeFrom').value,
        heure_fin: document.getElementById('timeTo').value
    };
     if (Object.values(reservation).some(value => !value)) {
        alert('Please fill in all fields');
        return;
    }
    const startTime = new Date(`1970-01-01T${reservation.heure_debut}:00`);
    const endTime = new Date(`1970-01-01T${reservation.heure_fin}:00`);

    if (endTime <= startTime) {
        alert('End time must be greater than start time');
        return;
    }
    try {
        const response = await fetch("http://localhost:8000/reservation/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(reservation)
        });

        if (!response.ok) throw new Error((await response.json()).message);
        alert('Reservation submitted successfully!');
    } catch (error) {
        alert('Error: ' + error.message);
        console.error("Error making reservation:", error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}
