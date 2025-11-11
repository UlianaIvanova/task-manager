let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentTags = JSON.parse(localStorage.getItem('tags')) || [];

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function saveTags() {
    localStorage.setItem('tags', JSON.stringify(currentTags));
}

function addTag() {
    const input = document.getElementById('tag-input');
    const tag = input.value.trim();
    if (!tag) return;

    if (!currentTags.includes(tag)) {
        currentTags.push(tag);
        saveTags();
    }
    input.value = '';
}

function addTask() {
    const input = document.getElementById('task-input');
    const deadline = document.getElementById('deadline-input').value;
    const taskText = input.value.trim();

    if (!taskText) return;

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        tags: [...selectedTags],
        deadline: deadline || null
    };

    tasks.push(newTask);
    saveTasks();
    input.value = '';
    selectedTags = [];
    renderTags();
    renderTasks();
}

let selectedTags = [];

function toggleTag(tag) {
    if (selectedTags.includes(tag)) {
        selectedTags = selectedTags.filter(t => t !== tag);
    } else {
        selectedTags.push(tag);
    }
}

function renderTags() {
    const container = document.getElementById('tags-container');
    container.innerHTML = '';
    currentTags.forEach(tag => {
        const cb = document.createElement('label');
        cb.innerHTML = `
            <input type="checkbox" onchange="toggleTag('${tag}')" ${selectedTags.includes(tag) ? 'checked' : ''}>
            ${tag}
        `;
        container.appendChild(cb);
    });
}

function getRandomColor() {
    const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
        '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

function renderTasks(filter = '') {
    const container = document.getElementById('tasks-container');
    container.innerHTML = '';

    const now = new Date();

    tasks.forEach(task => {
        if (!task.text.toLowerCase().includes(filter.toLowerCase())) return;

        const taskDate = task.deadline ? new Date(task.deadline) : null;
        const isOverdue = taskDate && taskDate < now && !task.completed;

        const div = document.createElement('div');
        div.className = `task ${isOverdue ? 'overdue' : ''}`;

        let tagsHtml = '';
        task.tags.forEach(tag => {
            const color = getRandomColor();
            tagsHtml += `<span class="tag" style="background-color: ${color}">${tag}</span>`;
        });

        div.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete(${task.id})">
            <span style="text-decoration: ${task.completed ? 'line-through' : 'none'}">${task.text}</span>
            ${task.deadline ? `<br><small>Дедлайн: ${task.deadline}</small>` : ''}
            <br>${tagsHtml}
            <button onclick="editTask(${task.id})">Редактировать</button>
            <button onclick="deleteTask(${task.id})">Удалить</button>
        `;

        container.appendChild(div);
    });
}

function toggleComplete(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {...task, completed: !task.completed};
        }
        return task;
    });
    saveTasks();
    renderTasks(document.getElementById('search-input').value);
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks(document.getElementById('search-input').value);
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Редактировать задачу:', task.text);
    if (newText === null) return;

    task.text = newText;
    saveTasks();
    renderTasks(document.getElementById('search-input').value);
}

function searchTasks() {
    const query = document.getElementById('search-input').value;
    renderTasks(query);
}

document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('dark');
    document.body.classList.toggle('light');
});

renderTags();
renderTasks();