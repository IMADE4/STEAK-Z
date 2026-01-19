document.addEventListener("DOMContentLoaded", () => {
    
    document.getElementById("registerForm").addEventListener("submit", async (event) => {
        event.preventDefault();

        const firstName = document.getElementById("firstname").value.trim();
        const lastName = document.getElementById("lastname").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!firstName || !lastName || !email || !password) {
            alert("All fields are required!");
            return;
        }

        try {
            const response = await fetch("http://localhost:8000/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ firstName, lastName, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Registration successful! You can now log in.");
                window.location.href = "../login/index.html"; // Redirect to login page
            } else {
                alert("Registration failed: " + (data.message || "Something went wrong"));
            }
        } catch (error) {
            console.error("Error:", error);
            alert("An error occurred. Please try again.");
        }
    });
});

