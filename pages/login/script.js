document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("http://localhost:8000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            alert("Login successful!");

            // Store user ID in localStorage for future use
            localStorage.setItem("user_id", data.id);
            localStorage.setItem("id_type", data.id_type); // Store user type for further checks

            // Redirect based on user type
            switch (data.id_type) {
                
                case 1:
                    window.location.href = "../manager/menu/index.html";
                    break;
                case 3:
                    window.location.href = "../customer/table/index.html";
                    break;
                case 2:
                    window.location.href = "../waiter/all-tables/index.html";
                    break;
                case 4:
                    window.location.href = "../admin/users/index.html";
                    break;    
                default:
                    alert("Unknown user type!");
            }
        } else {
            alert("Login failed: " + (data.message || "Invalid credentials"));
        }
    } catch (error) {
        console.error("Error:", error);
        alert("An error occurred. Please try again.");
    }
});
