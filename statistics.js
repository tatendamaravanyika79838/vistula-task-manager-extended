let SUPABASE_URL = "";
let SUPABASE_KEY = "";

async function loadConfiguration() {
    try {
        const response = await fetch("config.json");

        if (!response.ok) {
            throw new Error("Could not load config.json");
        }

        const config = await response.json();

        SUPABASE_URL = config.supabaseUrl;
        SUPABASE_KEY = config.supabaseKey;

        if (!SUPABASE_URL || !SUPABASE_KEY) {
            throw new Error("Supabase configuration is incomplete.");
        }

        await loadStatistics();

    } catch (error) {
        showMessage(error.message);
        console.error(error);
    }
}

async function loadStatistics() {
    const message = document.getElementById("statisticsMessage");

    try {
        message.textContent = "Loading statistics...";

        const headers = {
            "apikey": SUPABASE_KEY,
            "Authorization": `Bearer ${SUPABASE_KEY}`
        };

        const [tasksResponse, categoriesResponse] = await Promise.all([
            fetch(`${SUPABASE_URL}/rest/v1/tasks?select=id,completed,category_id`, {
                headers
            }),
            fetch(`${SUPABASE_URL}/rest/v1/categories?select=id,name`, {
                headers
            })
        ]);

        if (!tasksResponse.ok || !categoriesResponse.ok) {
            throw new Error("Unable to retrieve data from Supabase.");
        }

        const tasks = await tasksResponse.json();
        const categories = await categoriesResponse.json();

        displayOverview(tasks);
        displayCategoryStatistics(tasks, categories);

        message.textContent = "Statistics updated successfully.";

    } catch (error) {
        showMessage(error.message);
        console.error(error);
    }
}

function displayOverview(tasks) {
    const total = tasks.length;

    const completed = tasks.filter(task =>
        task.completed === true
    ).length;

    const incomplete = total - completed;

    const percentage = total === 0
        ? 0
        : ((completed / total) * 100).toFixed(1);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("incompleteTasks").textContent = incomplete;
    document.getElementById("completionPercentage").textContent =
        percentage + "%";
}

function displayCategoryStatistics(tasks, categories) {
    const container = document.getElementById("categoryStatistics");

    container.innerHTML = "";

    if (categories.length === 0) {
        container.textContent = "No categories found.";
        return;
    }

    categories.forEach(category => {
        const count = tasks.filter(task =>
            Number(task.category_id) === Number(category.id)
        ).length;

        const item = document.createElement("p");
        item.textContent = `${category.name}: ${count} tasks`;

        container.appendChild(item);
    });
}

function showMessage(message) {
    document.getElementById("statisticsMessage").textContent = message;
}

document.getElementById("refreshStatistics").addEventListener("click", loadStatistics);

loadConfiguration();