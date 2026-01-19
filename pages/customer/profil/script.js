document.addEventListener("DOMContentLoaded", async () => {
    const userId = localStorage.getItem("user_id");
    if (!userId) {
        alert("Please login first!");
        window.location.href = "../../login/index.html";
        return;
    }

    try {
        const response = await fetch(`http://localhost:8000/users/${userId}`);
        if (!response.ok) throw new Error("Failed to fetch user data");
        const user = await response.json();
        populateProfileForm(user);
    } catch (error) {
        console.error("Error fetching user data:", error);
        alert("Failed to load profile. Please try again later.");
    }
});

function populateProfileForm(user) {
    document.getElementById('firstName').value = user.firstName;
    document.getElementById('lastName').value = user.lastName;
    document.getElementById('email').value = user.email;
    document.getElementById('password').value = user.password;
}

async function updateProfile() {
    const userId = localStorage.getItem("user_id");
    const updatedUser = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch(`http://localhost:8000/users/${userId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedUser)
        });

        if (response.ok) {
            alert('Profile updated successfully!');
        } else {
            const error = await response.json();
            alert(error.message || 'Failed to update profile');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Failed to update profile. Please try again.');
    }
}


// Logout function
function logout() {
    localStorage.removeItem("user_id");
    localStorage.removeItem("id_type");

    window.location.href = "../../login/index.html";
}