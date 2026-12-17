
let editingTaskId = null;


// Get dashboard details
function getDashboard() {

    fetch("http://localhost:8080/api/tasks/dashboard")
    .then(response => response.json())
    .then(data => {

        document.getElementById("totalTasks").innerText = data.totalTasks;
        document.getElementById("pendingTasks").innerText = data.pendingTasks;
        document.getElementById("inProgressTasks").innerText = data.inProgressTasks;
        document.getElementById("completedTasks").innerText = data.completedTasks;
        document.getElementById("overdueTasks").innerText = data.overdueTasks;

    });
}


// Show task form
function showTaskForm() {

    editingTaskId = null;

    document.getElementById("formTitle").innerText = "Add Task";
    document.getElementById("saveButton").innerText = "Save Task";

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("status").value = "Pending";
    document.getElementById("priority").value = "High";
    document.getElementById("dueDate").value = "";

    document.getElementById("taskForm").style.display = "block";
}


// Hide task form
function hideTaskForm() {

    document.getElementById("taskForm").style.display = "none";

}


// Add or update task
function addTask() {

    let task = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        status: document.getElementById("status").value,
        priority: document.getElementById("priority").value,
        dueDate: document.getElementById("dueDate").value
    };

    if (task.title === "") {
        alert("Enter task title");
        return;
    }

    let url = "http://localhost:8080/api/tasks";
    let method = "POST";

    if (editingTaskId !== null) {
        url = url + "/" + editingTaskId;
        method = "PUT";
    }

    fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(task)
    })
    .then(response => response.json())
    .then(data => {

        if (editingTaskId === null) {
            alert("Task added successfully");
        } else {
            alert("Task updated successfully");
        }

        editingTaskId = null;

        hideTaskForm();
        loadTasks();
        getDashboard();
        loadCalendar();

    });
}


// Display all tasks
function loadTasks() {

    fetch("http://localhost:8080/api/tasks")
    .then(response => response.json())
    .then(tasks => {

        let taskList = document.getElementById("taskList");
        let pendingList = document.getElementById("pendingList");
        let progressList = document.getElementById("progressList");
        let completedList = document.getElementById("completedList");

        taskList.innerHTML = "";
        pendingList.innerHTML = "";
        progressList.innerHTML = "";
        completedList.innerHTML = "";

        tasks.forEach(task => {

            let taskDetails = `
                <div>
                    <h3>${task.title}</h3>
                    <p>${task.description || ""}</p>
                    <p>Priority: ${task.priority || ""}</p>
                    <p>Due Date: ${task.dueDate || ""}</p>

                    <button onclick="editTask(${task.id})">Edit</button>
                    <button onclick="deleteTask(${task.id})">Delete</button>
                </div>
                <hr>
            `;

            taskList.innerHTML += taskDetails;

            if (task.status === "Pending") {
                pendingList.innerHTML += taskDetails;
            }
            else if (task.status === "In Progress") {
                progressList.innerHTML += taskDetails;
            }
            else if (task.status === "Completed") {
                completedList.innerHTML += taskDetails;
            }

        });

    });
}


// Edit task
function editTask(id) {

    fetch("http://localhost:8080/api/tasks/" + id)
    .then(response => response.json())
    .then(task => {

        editingTaskId = id;

        document.getElementById("title").value = task.title;
        document.getElementById("description").value = task.description;
        document.getElementById("status").value = task.status;
        document.getElementById("priority").value = task.priority;
        document.getElementById("dueDate").value = task.dueDate || "";

        document.getElementById("formTitle").innerText = "Edit Task";
        document.getElementById("saveButton").innerText = "Update Task";

        document.getElementById("taskForm").style.display = "block";

    });
}


// Delete task
function deleteTask(id) {

    let choice = confirm("Are you sure you want to delete this task?");

    if (choice) {

        fetch("http://localhost:8080/api/tasks/" + id, {
            method: "DELETE"
        })
        .then(response => response.text())
        .then(data => {

            alert(data);

            loadTasks();
            getDashboard();
            loadCalendar();

        });

    }
}


// Calendar View

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();


// Load Calendar
function loadCalendar() {

    let monthNames = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    document.getElementById("monthYear").innerText =
        monthNames[currentMonth] + " " + currentYear;

    fetch("http://localhost:8080/api/tasks/calendar/month/"
        + currentYear + "/" + (currentMonth + 1))

    .then(response => response.json())

    .then(tasks => {

        let calendar = document.getElementById("calendarDates");

        calendar.innerHTML = "";

        // Get first day and total days
        let firstDay = new Date(currentYear, currentMonth, 1).getDay();

        let totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();

        // Adjust calendar to start from Monday
        if (firstDay === 0) {
            firstDay = 6;
        } else {
            firstDay = firstDay - 1;
        }

        // Add empty spaces
        for (let i = 0; i < firstDay; i++) {
            calendar.innerHTML += "<div></div>";
        }

        // Display dates
        for (let day = 1; day <= totalDays; day++) {

            let date = currentYear + "-";

            if (currentMonth + 1 < 10) {
                date += "0";
            }

            date += (currentMonth + 1) + "-";

            if (day < 10) {
                date += "0";
            }

            date += day;

            let hasTask = false;

            // Check whether date has tasks
            for (let i = 0; i < tasks.length; i++) {

                if (tasks[i].dueDate === date) {
                    hasTask = true;
                }

            }

            if (hasTask) {

                calendar.innerHTML +=
                    '<button class="calendar-date has-task" onclick="showCalendarTasks(\'' + date + '\')">'
                    + day + ' •</button>';

            } else {

                calendar.innerHTML +=
                    '<button class="calendar-date" onclick="showCalendarTasks(\'' + date + '\')">'
                    + day + '</button>';

            }

        }

    });

}


// Previous Month
function previousMonth() {

    currentMonth--;

    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }

    loadCalendar();

}


// Next Month
function nextMonth() {

    currentMonth++;

    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }

    loadCalendar();

}


// Show Tasks for Selected Date
function showCalendarTasks(date) {

    fetch("http://localhost:8080/api/tasks/calendar/date/" + date)

    .then(response => response.json())

    .then(tasks => {

        let result = "<h3>Tasks for " + date + "</h3>";

        if (tasks.length === 0) {

            result += "<p>No tasks scheduled for this day.</p>";

        } else {

            for (let i = 0; i < tasks.length; i++) {

                result += "<div>";
                result += "<h3>" + tasks[i].title + "</h3>";
                result += "<p>" + tasks[i].description + "</p>";
                result += "<p>Status: " + tasks[i].status + "</p>";
                result += "<p>Priority: " + tasks[i].priority + "</p>";
                result += "</div><hr>";

            }

        }

        document.getElementById("calendarTasks").innerHTML = result;

    });

}


// Load data when page opens
getDashboard();
loadTasks();
loadCalendar();
