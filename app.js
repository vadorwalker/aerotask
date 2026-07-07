// AeroTask - Application Logic

// --- State Management ---
let state = {
  lists: [],
  activeListId: null,
  theme: 'dark'
};

// --- DOM Elements ---
const themeToggleBtn = document.getElementById('theme-toggle');
const tabsContainer = document.getElementById('tabs-container');
const addListBtn = document.getElementById('add-list-btn');
const activeListTitle = document.getElementById('active-list-title');
const listStatsText = document.getElementById('list-stats-text');
const listProgressBar = document.getElementById('list-progress-bar');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const newTaskForm = document.getElementById('new-task-form');
const taskInput = document.getElementById('task-input');

// Modals
const listModal = document.getElementById('list-modal');
const newListForm = document.getElementById('new-list-form');
const listNameInput = document.getElementById('list-name-input');
const closeModalBtn = document.getElementById('close-modal-btn');

const renameModal = document.getElementById('rename-modal');
const renameListForm = document.getElementById('rename-list-form');
const renameNameInput = document.getElementById('rename-name-input');
const closeRenameBtn = document.getElementById('close-rename-btn');
const deleteListBtn = document.getElementById('delete-list-btn');

// Keep track of list ID currently being edited/renamed
let listIdToManage = null;

// --- Local Storage Integration ---
function loadState() {
  const savedState = localStorage.getItem('aerotask_state');
  if (savedState) {
    try {
      state = JSON.parse(savedState);
    } catch (e) {
      console.error('Failed to parse localStorage state, resetting:', e);
      initializeDefaultState();
    }
  } else {
    initializeDefaultState();
  }

  // Set initial theme
  document.documentElement.setAttribute('data-theme', state.theme);
}

function initializeDefaultState() {
  const defaultListId = 'list-' + Date.now();
  state = {
    lists: [
      {
        id: defaultListId,
        name: 'Personal Tasks 🌟',
        tasks: [
          { id: 'task-1', text: 'Welcome to AeroTask! 👋', checked: false },
          { id: 'task-2', text: 'Try creating a new list using the + button above', checked: false },
          { id: 'task-3', text: 'Double click this tab (or any tab) to rename or delete it', checked: false },
          { id: 'task-4', text: 'Completed tasks get crossed out automatically', checked: true }
        ]
      },
      {
        id: 'list-work',
        name: 'Work 💼',
        tasks: [
          { id: 'task-w1', text: 'Review implementation plan', checked: true },
          { id: 'task-w2', text: 'Deploy the to-do application', checked: false }
        ]
      }
    ],
    activeListId: defaultListId,
    theme: 'dark'
  };
  saveState();
}

function saveState() {
  localStorage.setItem('aerotask_state', JSON.stringify(state));
}

// --- Theme Toggling ---
function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  saveState();
}

// --- Modal Utilities ---
function openModal(modal) {
  modal.classList.add('active');
  const input = modal.querySelector('input');
  if (input) {
    setTimeout(() => input.focus(), 100);
  }
}

function closeModal(modal) {
  modal.classList.remove('active');
  const form = modal.querySelector('form');
  if (form) form.reset();
}

// --- Render Engine ---

// Renders the tab buttons dynamically
function renderTabs() {
  tabsContainer.innerHTML = '';
  
  state.lists.forEach(list => {
    const tabBtn = document.createElement('button');
    tabBtn.className = `tab-btn ${list.id === state.activeListId ? 'active' : ''}`;
    tabBtn.setAttribute('data-id', list.id);
    
    // Tab label
    const labelSpan = document.createElement('span');
    labelSpan.textContent = list.name;
    tabBtn.appendChild(labelSpan);
    
    // Switch on click
    tabBtn.addEventListener('click', () => {
      setActiveList(list.id);
    });

    // Rename/delete on double-click
    tabBtn.addEventListener('dblclick', (e) => {
      e.preventDefault();
      listIdToManage = list.id;
      renameNameInput.value = list.name;
      openModal(renameModal);
    });

    tabsContainer.appendChild(tabBtn);
  });
}

// Renders tasks and updates progress elements
function renderTasks() {
  taskList.innerHTML = '';
  const activeList = state.lists.find(l => l.id === state.activeListId);
  
  if (!activeList) {
    activeListTitle.textContent = 'No active list';
    listStatsText.textContent = '';
    listProgressBar.style.width = '0%';
    emptyState.style.display = 'flex';
    return;
  }

  // Update headers
  activeListTitle.textContent = activeList.name;
  
  const tasks = activeList.tasks || [];
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.checked).length;
  
  // Update stats
  listStatsText.textContent = `${completedTasks} / ${totalTasks} completed`;
  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  listProgressBar.style.width = `${completionPercentage}%`;

  if (totalTasks === 0) {
    emptyState.style.display = 'flex';
  } else {
    emptyState.style.display = 'none';
    
    tasks.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item ${task.checked ? 'checked' : ''}`;
      li.setAttribute('data-task-id', task.id);

      // Left panel with checkbox and text
      const leftDiv = document.createElement('div');
      leftDiv.className = 'task-left';
      
      const customCheckbox = document.createElement('div');
      customCheckbox.className = 'custom-checkbox';
      // Inline dynamic SVG for checkmark
      customCheckbox.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
      
      const textSpan = document.createElement('span');
      textSpan.className = 'task-text';
      textSpan.textContent = task.text;

      leftDiv.appendChild(customCheckbox);
      leftDiv.appendChild(textSpan);
      
      // Delete button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-task-btn';
      deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
      deleteBtn.innerHTML = `
        <svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      `;

      // Handle Task Toggling (click anywhere on the task content except the delete button)
      leftDiv.addEventListener('click', () => {
        toggleTask(task.id);
      });

      // Handle Task Deletion
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Avoid triggering toggle
        deleteTask(task.id);
      });

      li.appendChild(leftDiv);
      li.appendChild(deleteBtn);
      taskList.appendChild(li);
    });
  }
}

function renderAll() {
  renderTabs();
  renderTasks();
}

// --- State Mutations ---

function setActiveList(listId) {
  state.activeListId = listId;
  saveState();
  renderAll();
  
  // Scroll active tab into view if needed
  const activeTab = document.querySelector(`.tab-btn[data-id="${listId}"]`);
  if (activeTab) {
    activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function createNewList(name) {
  const newListId = 'list-' + Date.now();
  const newList = {
    id: newListId,
    name: name.trim(),
    tasks: []
  };
  state.lists.push(newList);
  state.activeListId = newListId;
  saveState();
  renderAll();
}

function renameList(listId, newName) {
  const list = state.lists.find(l => l.id === listId);
  if (list) {
    list.name = newName.trim();
    saveState();
    renderAll();
  }
}

function deleteList(listId) {
  const index = state.lists.findIndex(l => l.id === listId);
  if (index !== -1) {
    state.lists.splice(index, 1);
    
    // Handle active list updates
    if (state.activeListId === listId) {
      if (state.lists.length > 0) {
        state.activeListId = state.lists[0].id;
      } else {
        // Automatically create a default list if they delete the last list
        const defaultListId = 'list-' + Date.now();
        state.lists.push({
          id: defaultListId,
          name: 'Inbox 📥',
          tasks: []
        });
        state.activeListId = defaultListId;
      }
    }
    
    saveState();
    renderAll();
  }
}

function addTask(text) {
  const activeList = state.lists.find(l => l.id === state.activeListId);
  if (activeList) {
    const newTask = {
      id: 'task-' + Date.now(),
      text: text.trim(),
      checked: false
    };
    activeList.tasks.push(newTask);
    saveState();
    renderTasks();
  }
}

function toggleTask(taskId) {
  const activeList = state.lists.find(l => l.id === state.activeListId);
  if (activeList) {
    const task = activeList.tasks.find(t => t.id === taskId);
    if (task) {
      task.checked = !task.checked;
      saveState();
      renderTasks();
    }
  }
}

function deleteTask(taskId) {
  const activeList = state.lists.find(l => l.id === state.activeListId);
  if (activeList) {
    const taskIndex = activeList.tasks.findIndex(t => t.id === taskId);
    if (taskIndex !== -1) {
      // Find element to add slide-out animation
      const taskEl = document.querySelector(`.task-item[data-task-id="${taskId}"]`);
      if (taskEl) {
        taskEl.style.transform = 'translateX(-20px)';
        taskEl.style.opacity = '0';
        taskEl.style.transition = 'all 0.2s ease';
        
        setTimeout(() => {
          activeList.tasks.splice(taskIndex, 1);
          saveState();
          renderTasks();
        }, 200);
      } else {
        activeList.tasks.splice(taskIndex, 1);
        saveState();
        renderTasks();
      }
    }
  }
}

// --- Event Listeners ---

// Theme Toggle
themeToggleBtn.addEventListener('click', toggleTheme);

// Add List Modals & Forms
addListBtn.addEventListener('click', () => openModal(listModal));
closeModalBtn.addEventListener('click', () => closeModal(listModal));

newListForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = listNameInput.value;
  if (name.trim()) {
    createNewList(name);
    closeModal(listModal);
  }
});

// Rename / Delete Modals & Forms
closeRenameBtn.addEventListener('click', () => closeModal(renameModal));

renameListForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const newName = renameNameInput.value;
  if (newName.trim() && listIdToManage) {
    renameList(listIdToManage, newName);
    closeModal(renameModal);
  }
});

deleteListBtn.addEventListener('click', () => {
  if (listIdToManage) {
    if (confirm('Are you sure you want to delete this list and all its tasks?')) {
      deleteList(listIdToManage);
      closeModal(renameModal);
    }
  }
});

// Add Task Form
newTaskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value;
  if (text.trim()) {
    addTask(text);
    taskInput.value = '';
    taskInput.focus();
  }
});

// Close modals when clicking outside
window.addEventListener('click', (e) => {
  if (e.target === listModal) closeModal(listModal);
  if (e.target === renameModal) closeModal(renameModal);
});

// Escape key to close modals
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal(listModal);
    closeModal(renameModal);
  }
});

// --- Initialize App ---
loadState();
renderAll();
console.log('AeroTask loaded successfully.');
