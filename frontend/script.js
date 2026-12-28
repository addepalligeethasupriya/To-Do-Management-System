
let editingTaskId = null;

let weeklyChartInstance = null;
let monthlyChartInstance = null;


// Get dashboard details
function getDashboard() {

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/dashboard")
    .then(response => response.json())
    .then(data => {

        document.getElementById("totalTasks").innerText = data.totalTasks;
        document.getElementById("pendingTasks").innerText = data.pendingTasks;
        document.getElementById("inProgressTasks").innerText = data.inProgressTasks;
        document.getElementById("completedTasks").innerText = data.completedTasks;
        document.getElementById("overdueTasks").innerText = data.overdueTasks;

    });
}


// Show or hide notification panel
function toggleNotifications() {

    let panel = document.getElementById("notificationPanel");

    if (panel.style.display === "block") {
        panel.style.display = "none";
    } else {
        panel.style.display = "block";
        loadNotifications();
    }
}


// Load all notifications
function loadNotifications() {

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/today")
    .then(response => response.json())
    .then(tasks => {
        displayNotifications("todayNotifications", tasks);
    })
    .catch(error => {
        document.getElementById("todayNotifications").innerText =
            "Unable to load notifications";
    });


    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/weekly")
    .then(response => response.json())
    .then(tasks => {
        displayNotifications("weeklyNotifications", tasks);
    })
    .catch(error => {
        document.getElementById("weeklyNotifications").innerText =
            "Unable to load notifications";
    });


    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/monthly")
    .then(response => response.json())
    .then(tasks => {
        displayNotifications("monthlyNotifications", tasks);
    })
    .catch(error => {
        document.getElementById("monthlyNotifications").innerText =
            "Unable to load notifications";
    });


    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/overdue")
    .then(response => response.json())
    .then(tasks => {
        displayNotifications("overdueNotifications", tasks);
    })
    .catch(error => {
        document.getElementById("overdueNotifications").innerText =
            "Unable to load notifications";
    });

}


// Display notifications
function displayNotifications(elementId, tasks) {

    let container = document.getElementById(elementId);

    container.innerHTML = "";

    if (tasks.length === 0) {
        container.innerHTML = "<p class='no-notification'>No tasks</p>";
    } else {

        tasks.forEach(task => {

            let taskDetails = `
                <div class="notification-item">
                    <strong>${task.title}</strong>
                    <p>Due: ${task.dueDate || "No date"}</p>
                    <p>Status: ${task.status}</p>
                </div>
            `;

            container.innerHTML += taskDetails;

        });

    }

    updateNotificationCount();

}


// Update notification bell count
function updateNotificationCount() {

    Promise.all([

        fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/today")
            .then(response => response.json()),

        fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/weekly")
            .then(response => response.json()),

        fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/monthly")
            .then(response => response.json()),

        fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/notifications/overdue")
            .then(response => response.json())

    ])
    .then(results => {

        let uniqueTasks = new Set();

        results.forEach(tasks => {
            tasks.forEach(task => {
                uniqueTasks.add(task.id);
            });
        });

        document.getElementById("notificationCount").innerText =
            uniqueTasks.size;

    })
    .catch(error => {
        console.log("Notification count error:", error);
    });

}


// Logout
function logout() {
    window.location.href = "login.html";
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

    let url = "https://to-do-management-system-58ai.onrender.com/api/tasks";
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
        refreshAll();

    });

}


// Refresh all sections
function refreshAll() {

    loadTasks();
    getDashboard();
    loadCalendar();
    loadNotifications();
    loadAnalysis();

}


// Display all tasks
function loadTasks() {

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks")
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

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/" + id)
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

        fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/" + id, {
            method: "DELETE"
        })
        .then(response => response.text())
        .then(data => {

            alert(data);

            refreshAll();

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

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/calendar/month/"
        + currentYear + "/" + (currentMonth + 1))

    .then(response => response.json())

    .then(tasks => {

        let calendar = document.getElementById("calendarDates");

        calendar.innerHTML = "";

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

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks/calendar/date/" + date)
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


// Weekly and Monthly Pie Charts
function loadAnalysis() {

    fetch("https://to-do-management-system-58ai.onrender.com/api/tasks")
    .then(response => response.json())
    .then(tasks => {

        let today = new Date();

        let monday = new Date(today);
        monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
        monday.setHours(0, 0, 0, 0);

        let sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        sunday.setHours(23, 59, 59, 999);

        let weeklyTasks = tasks.filter(task => {

            if (!task.dueDate) return false;

            let date = new Date(task.dueDate + "T00:00:00");

            return date >= monday && date <= sunday;

        });

        let monthlyTasks = tasks.filter(task => {

            if (!task.dueDate) return false;

            let date = new Date(task.dueDate + "T00:00:00");

            return date.getMonth() === today.getMonth() &&
                   date.getFullYear() === today.getFullYear();

        });


        function getCounts(list) {

            return [
                list.filter(t => t.status === "Pending").length,
                list.filter(t => t.status === "In Progress").length,
                list.filter(t => t.status === "Completed").length
            ];

        }


        // Remove old charts before creating new ones
        if (weeklyChartInstance !== null) {
            weeklyChartInstance.destroy();
        }

        if (monthlyChartInstance !== null) {
            monthlyChartInstance.destroy();
        }


        // Weekly Pie Chart
        weeklyChartInstance = new Chart(
            document.getElementById("weeklyChart"),
            {
                type: "pie",
                data: {
                    labels: ["Pending", "In Progress", "Completed"],
                    datasets: [{
                        data: getCounts(weeklyTasks),
                        backgroundColor: [
                            "#F6A40D",
                            "#4285F4",
                            "#28A745"
                        ]
                    }]
                }
            }
        );


        // Monthly Pie Chart
        monthlyChartInstance = new Chart(
            document.getElementById("monthlyChart"),
            {
                type: "pie",
                data: {
                    labels: ["Pending", "In Progress", "Completed"],
                    datasets: [{
                        data: getCounts(monthlyTasks),
                        backgroundColor: [
                            "#F6A40D",
                            "#4285F4",
                            "#28A745"
                        ]
                    }]
                }
            }
        );

    });

}


// Load data when page opens
getDashboard();
loadTasks();
loadCalendar();
loadNotifications();
loadAnalysis();
