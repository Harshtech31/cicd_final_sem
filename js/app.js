// Data Storage
let departments = JSON.parse(localStorage.getItem('departments')) || ['HR', 'Engineering', 'Sales'];
let visitors = JSON.parse(localStorage.getItem('visitors')) || [];

// DOM Elements
const pages = document.querySelectorAll('.page');
const navBtns = document.querySelectorAll('.nav-btn');

// Navigation
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.target;

        // Update Active State
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        pages.forEach(p => p.classList.remove('active'));
        document.getElementById(target).classList.add('active');

        // Refresh Data
        renderDepartments();
        renderVisitors();
        updateDashboard();
    });
});

// --- Dashboard ---
function updateDashboard() {
    document.getElementById('totalVisitors').textContent = visitors.length;

    const today = new Date().toISOString().split('T')[0];
    const todayCount = visitors.filter(v => v.inTime.startsWith(today)).length;
    document.getElementById('todayVisitors').textContent = todayCount;
}

// --- Departments ---
const deptForm = document.getElementById('deptForm');
const deptTableBody = document.getElementById('deptTableBody');
const visitorDeptSelect = document.getElementById('visitorDept');

function renderDepartments() {
    // Render Table
    deptTableBody.innerHTML = departments.map((dept, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${dept}</td>
            <td><button class="delete-dept" onclick="deleteDept(${index})">Delete</button></td>
        </tr>
    `).join('');

    // Render Dropdown
    visitorDeptSelect.innerHTML = '<option value="">Select Department</option>' +
        departments.map(dept => `<option value="${dept}">${dept}</option>`).join('');
}

window.deleteDept = (index) => {
    if (confirm('Are you sure you want to delete this department?')) {
        departments.splice(index, 1);
        saveData();
        renderDepartments();
    }
};

deptForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('deptName').value;
    if (name) {
        departments.push(name);
        document.getElementById('deptName').value = '';
        saveData();
        renderDepartments();
    }
});

// --- Visitors ---
const visitorForm = document.getElementById('visitorForm');
const visitorTableBody = document.getElementById('visitorTableBody');

function renderVisitors() {
    const html = visitors.map((v, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${v.name}</td>
            <td>${v.phone}</td>
            <td>${v.dept}</td>
            <td>${new Date(v.inTime).toLocaleString()}</td>
            <td>${v.outTime ? new Date(v.outTime).toLocaleString() : '-'}</td>
            <td>
                ${!v.outTime ? `<button class="mark-out" onclick="markOut(${v.id})">Mark Out</button>` : 'Completed'}
            </td>
        </tr>
    `).join('');
    visitorTableBody.innerHTML = html;
}

window.markOut = (id) => {
    const visitor = visitors.find(v => v.id === id);
    if (visitor) {
        visitor.outTime = new Date().toISOString();
        saveData();
        renderVisitors();
        updateDashboard();
    }
};

visitorForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newVisitor = {
        id: Date.now(),
        name: document.getElementById('visitorName').value,
        phone: document.getElementById('visitorPhone').value,
        dept: document.getElementById('visitorDept').value,
        reason: document.getElementById('visitorReason').value,
        inTime: new Date().toISOString(),
        outTime: null
    };

    visitors.unshift(newVisitor); // Add to top
    visitorForm.reset();
    saveData();
    renderVisitors();
    updateDashboard();
    alert('Visitor Added Successfully!');
});

// --- Search ---
const searchInput = document.getElementById('searchInput');
const searchTableBody = document.getElementById('searchTableBody');

searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = visitors.filter(v =>
        v.name.toLowerCase().includes(term) ||
        v.phone.includes(term)
    );

    searchTableBody.innerHTML = filtered.map((v, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${v.name}</td>
            <td>${v.phone}</td>
            <td>${v.dept}</td>
            <td>${new Date(v.inTime).toLocaleString()}</td>
            <td>${v.outTime ? new Date(v.outTime).toLocaleString() : '-'}</td>
        </tr>
    `).join('');
});

// --- Reports ---
const reportForm = document.getElementById('reportForm');
const reportTableBody = document.getElementById('reportTableBody');

reportForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fromDate = new Date(document.getElementById('fromDate').value);
    const toDate = new Date(document.getElementById('toDate').value);
    toDate.setHours(23, 59, 59); // End of day

    const filtered = visitors.filter(v => {
        const vDate = new Date(v.inTime);
        return vDate >= fromDate && vDate <= toDate;
    });

    reportTableBody.innerHTML = filtered.map((v, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${v.name}</td>
            <td>${v.phone}</td>
            <td>${v.dept}</td>
            <td>${new Date(v.inTime).toLocaleString()}</td>
            <td>${v.outTime ? new Date(v.outTime).toLocaleString() : '-'}</td>
        </tr>
    `).join('');
});

// --- Utilities ---
function saveData() {
    localStorage.setItem('departments', JSON.stringify(departments));
    localStorage.setItem('visitors', JSON.stringify(visitors));
}

// Initial Load
renderDepartments();
renderVisitors();
updateDashboard();
