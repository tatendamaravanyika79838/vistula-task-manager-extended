let config;
let tasks = [];

// Connect to the Supabase REST API
async function apiRequest(endpoint, method = "GET", data = null) {
    const response = await fetch(
        `${config.supabaseUrl}/rest/v1/${endpoint}`,
        {
            method: method,
            headers: {
                "apikey": config.supabaseKey,
                "Content-Type": "application/json",
                "Prefer": "return=representation"
            },
            body: data ? JSON.stringify(data) : null
        }
    );

    if (!response.ok) {
        throw new Error(await response.text());
    }

    return response.json();
}

// Display messages
function showMessage(message) {
    document.getElementById("message").textContent = message;
}

// Load categories from Supabase
async function loadCategories() {
    const categories = await apiRequest("categories?select=*");

    const taskCategory = document.getElementById("task-category");
    const filterCategory = document.getElementById("filter-category");

    const selectedTask = taskCategory.value;
    const selectedFilter = filterCategory.value;

    taskCategory.innerHTML =
        '<option value="">Select category</option>';

    filterCategory.innerHTML =
        '<option value="">All Categories</option>';

    categories.forEach(category => {
        taskCategory.add(new Option(category.name, category.id));
        filterCategory.add(new Option(category.name, category.id));
    });

    taskCategory.value = selectedTask;
    filterCategory.value = selectedFilter;
}

// Create a new category
document.getElementById("category-form")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("category-name").value.trim();

        if (!name) return;

        try {
            await apiRequest("categories", "POST", { name: name });

            this.reset();
            await loadCategories();
            showMessage("Category added successfully!");
        } catch (error) {
            showMessage(error.message);
        }
    });

// Retrieve tasks and apply filters
async function loadTasks() {
    const category = document.getElementById("filter-category").value;
    const status = document.getElementById("filter-status").value;

    let endpoint = "tasks?select=*,categories(name)&order=id.desc";

    if (category !== "") {
        endpoint += `&category_id=eq.${category}`;
    }

    if (status !== "") {
        endpoint += `&completed=eq.${status}`;
    }

    tasks = await apiRequest(endpoint);
    displayTasks();
}

// Display tasks on the website
function displayTasks() {
    const list = document.getElementById("task-list");
    list.innerHTML = "";

    if (tasks.length === 0) {
        list.textContent = "No tasks found.";
        return;
    }

    tasks.forEach(task => {
        const card = document.createElement("div");

        card.className = task.completed
            ? "task completed"
            : "task";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "";

        const category = document.createElement("p");
        category.className = "category";
        category.textContent =
            "Category: " + (task.categories?.name || "Unknown");

        const status = document.createElement("p");
        status.textContent = task.completed
            ? "Status: Completed"
            : "Status: Incomplete";

        const completeButton = document.createElement("button");
        completeButton.textContent = task.completed
            ? "Mark Incomplete"
            : "Mark Completed";

        completeButton.onclick = () =>
            toggleTask(task.id, task.completed);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.onclick = () => editTask(task.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteTask(task.id);

        card.append(
            title,
            description,
            category,
            status,
            completeButton,
            editButton,
            deleteButton
        );

        list.appendChild(card);
    });
}

// Add or update a task
document.getElementById("task-form")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const id = document.getElementById("task-id").value;

        const task = {
            title: document.getElementById("task-title").value.trim(),
            description: document.getElementById("task-description").value,
            category_id: Number(
                document.getElementById("task-category").value
            )
        };

        if (!task.title || !task.category_id) return;

        try {
            if (id) {
                await apiRequest(`tasks?id=eq.${id}`, "PATCH", task);
                showMessage("Task updated successfully!");
            } else {
                await apiRequest("tasks", "POST", task);
                showMessage("Task added successfully!");
            }

            resetForm();
            await loadTasks();
        } catch (error) {
            showMessage(error.message);
        }
    });

// Load an existing task into the form
function editTask(id) {
    const task = tasks.find(task => task.id === id);

    document.getElementById("task-id").value = task.id;
    document.getElementById("task-title").value = task.title;
    document.getElementById("task-description").value =
        task.description || "";
    document.getElementById("task-category").value = task.category_id;

    document.getElementById("save-task").textContent = "Update Task";
    document.getElementById("cancel-edit").hidden = false;

    document.getElementById("task-form").scrollIntoView({
        behavior: "smooth"
    });
}

// Reset the task form
function resetForm() {
    document.getElementById("task-form").reset();
    document.getElementById("task-id").value = "";
    document.getElementById("save-task").textContent = "Add Task";
    document.getElementById("cancel-edit").hidden = true;
}

document.getElementById("cancel-edit")
    .addEventListener("click", resetForm);

// Mark a task as completed or incomplete
async function toggleTask(id, completed) {
    try {
        await apiRequest(`tasks?id=eq.${id}`, "PATCH", {
            completed: !completed
        });

        await loadTasks();
        showMessage("Task status updated!");
    } catch (error) {
        showMessage(error.message);
    }
}

// Delete a task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        await apiRequest(`tasks?id=eq.${id}`, "DELETE");

        if (document.getElementById("task-id").value === String(id)) {
            resetForm();
        }

        await loadTasks();
        showMessage("Task deleted successfully!");
    } catch (error) {
        showMessage(error.message);
    }
}

// Apply filters when selections change
async function applyFilters() {
    try {
        await loadTasks();
    } catch (error) {
        showMessage(error.message);
    }
}

document.getElementById("filter-category")
    .addEventListener("change", applyFilters);

document.getElementById("filter-status")
    .addEventListener("change", applyFilters);

// Start the application
async function initialize() {
    try {
        const response = await fetch("config.json");

        if (!response.ok) {
            throw new Error("Could not load config.json");
        }

        config = await response.json();

        await loadCategories();
        await loadTasks();

        showMessage("Connected to Supabase successfully!");
    } catch (error) {
        showMessage("Connection error: " + error.message);
    }
}

initialize();