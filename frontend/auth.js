
// Signup
function signup(event) {

    event.preventDefault();

    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    let user = {
        name: name,
        email: email,
        password: password
    };

    fetch("https://to-do-management-system-58ai.onrender.com/api/auth/signup", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    })
    .then(response => response.text())
    .then(data => {

        alert(data);

        if (data === "Signup successful") {
            window.location.href = "login.html";
        }

    })
    .catch(error => {
        alert("Something went wrong");
        console.log(error);
    });
}


// Login
function login(event) {

    event.preventDefault();

    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    let user = {
        email: email,
        password: password
    };

    fetch("https://to-do-management-system-58ai.onrender.com/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(user)
    })
    .then(response => response.text())
    .then(data => {

        alert(data);

        if (data === "Login successful") {
            window.location.href = "index.html";
        }

    })
    .catch(error => {
        alert("Something went wrong");
        console.log(error);
    });
}
