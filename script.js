/**
 * SLT TRACKER - CORE LOGIC
 * Structure: Schools -> Students -> Logs
 */

// 1. DATA INITIALIZATION
let schools = JSON.parse(localStorage.getItem('slt_data')) || [];
let currentView = 'schools'; // 'schools' or 'students'
let activeSchoolId = null;
let currentStudentId = null;

// 2. MASTER RENDER ENGINE
function renderApp() {
    const mainContainer = document.getElementById('mainContainer');
    if (!mainContainer) return;

    // IMPORTANT: This clears everything (cards, headers, buttons) 
    // before we decide what to draw next.
    mainContainer.innerHTML = ''; 

    if (currentView === 'schools') {
        renderSchoolsView(mainContainer);
    } else {
        renderStudentsView(mainContainer);
    }
}
// 3. SCHOOL LIST VIEW
function renderSchoolsView(container) {
    const header = document.createElement('div');
    header.innerHTML = '<h1 class="page-title">My Schools</h1>';
    container.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'school-grid';
    
    if (schools.length === 0) {
        grid.innerHTML = '<p class="empty-msg">No schools added. Tap + to start.</p>';
    }

    schools.forEach(school => {
        const card = document.createElement('div');
        card.className = 'school-card';
        card.onclick = () => {
            activeSchoolId = school.id;
            currentView = 'students';
            renderApp();
        };
        card.innerHTML = `
            <h2>${school.name}</h2>
            <span class="badge-count">${school.students.length} Students</span>
        `;
        grid.appendChild(card);
    });
    container.appendChild(grid);
}

// 4. STUDENT LIST VIEW
function renderApp() {
    const mainContainer = document.getElementById('mainContainer');
    if (!mainContainer) return;

    // IMPORTANT: This clears everything (cards, headers, buttons) 
    // before we decide what to draw next.
    mainContainer.innerHTML = ''; 

    if (currentView === 'schools') {
        renderSchoolsView(mainContainer);
    } else {
        renderStudentsView(mainContainer);
    }
}

function renderStudentsView(container) {
    const school = schools.find(s => s.id === activeSchoolId);
    if (!school) return;

    // We build the "Student Page" template here
    container.innerHTML = `
        <div class="header-nav">
            <button onclick="goToSchools()" class="back-btn">← All Schools</button>
            <div class="header-text">
                <h1>${school.name}</h1>
                <p>${school.students.length} Students Enrolled</p>
            </div>
        </div>
        <div id="activeStudentGrid" class="student-grid"></div>
    `;

    // Now we target the grid we just created above
    const grid = document.getElementById('activeStudentGrid');

    if (school.students.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <p>No students added to this school yet.</p>
                <button class="log-action-btn" onclick="openModal('addStudentModal')">Add First Student</button>
            </div>`;
        return;
    }

    // Loop and append the beautiful cards
    school.students.forEach(student => {
        const card = createStudentCard(student);
        grid.appendChild(card);
    });
}

// 5. DATA ACTIONS (ADD/DELETE/LOG)
function addSchool() {
    const nameInput = document.getElementById('newSchoolName');
    if (!nameInput.value) return;

    const newSchool = {
        id: Date.now(),
        name: nameInput.value,
        students: []
    };

    schools.push(newSchool);
    saveAndRefresh();
    closeModal('addSchoolModal');
    nameInput.value = '';
}

function addStudent() {
    const name = document.getElementById('stuName').value;
    const direct = parseFloat(document.getElementById('stuDirect').value) || 8;
    const indirect = parseFloat(document.getElementById('stuIndirect').value) || 22;

    if (!name) return;

    const school = schools.find(s => s.id === activeSchoolId);
    school.students.push({
        id: Date.now(),
        name: name,
        directTarget: direct,
        indirectTarget: indirect,
        directLogged: 0,
        indirectLogged: 0
    });

    saveAndRefresh();
    closeModal('addStudentModal');
    document.getElementById('stuName').value = '';
}

function submitLog() {
    const type = document.getElementById('logType').value;
    const amount = parseFloat(document.getElementById('logAmount').value);
    
    if (!amount || amount <= 0) return;

    const school = schools.find(s => s.id === activeSchoolId);
    const student = school.students.find(s => s.id === currentStudentId);

    if (student) {
        if (type === 'direct') student.directLogged += amount;
        else student.indirectLogged += amount;

        saveAndRefresh();
        closeModal('logSessionModal');
        document.getElementById('logAmount').value = '';
    }
}

function deleteStudent(studentId) {
    if (confirm("Delete this student profile and all logged data?")) {
        const school = schools.find(s => s.id === activeSchoolId);
        school.students = school.students.filter(s => s.id !== studentId);
        saveAndRefresh();
    }
}

// 6. UTILITIES & NAVIGATION
function saveAndRefresh() {
    localStorage.setItem('slt_data', JSON.stringify(schools));
    renderApp();
}

function goToSchools() {
    currentView = 'schools';
    activeSchoolId = null;
    renderApp();
}

function handleFabClick() {
    if (currentView === 'schools') openModal('addSchoolModal');
    else openModal('addStudentModal');
}

function setTime(val) {
    document.getElementById('logAmount').value = val;
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    event.target.classList.add('active');
}

function openModal(id) {
    document.getElementById(id).style.display = 'block';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

function openLogModal(id) {
    currentStudentId = id;
    const school = schools.find(s => s.id === activeSchoolId);
    const student = school.students.find(s => s.id === id);
    
    document.getElementById('logModalTitle').innerText = `Log for ${student.name}`;
    document.getElementById('logDate').value = new Date().toISOString().split('T')[0];
    openModal('logSessionModal');
}

// 7. INITIALIZE
document.addEventListener('DOMContentLoaded', () => {
    // Force reset view to schools on refresh
    currentView = 'schools';
    activeSchoolId = null;
    renderApp();
});

window.onclick = function(event) {
    if (event.target.className === 'modal-overlay') {
        event.target.style.display = 'none';
    }
};


function createStudentCard(student) {
    const directRem = (student.directTarget - student.directLogged).toFixed(1);
    const indirectRem = (student.indirectTarget - student.indirectLogged).toFixed(1);
    const dPct = Math.min((student.directLogged / student.directTarget) * 100, 100);
    const iPct = Math.min((student.indirectLogged / student.indirectTarget) * 100, 100);

    const dClass = directRem <= 1 ? 'danger' : (directRem <= 3 ? 'warning' : 'purple');
    const iClass = indirectRem <= 5 ? 'danger' : (indirectRem <= 10 ? 'warning' : 'teal');

    const card = document.createElement('div');
    card.className = 'student-card';
    card.innerHTML = `
        <div class="card-header">
            <h3>${student.name}</h3>
            <button class="close-btn" onclick="deleteStudent(${student.id})">&times;</button>
        </div>
        <div class="stat-section">
            <div class="stat-meta">
                <span>DIRECT</span>
                <span class="remaining-text ${dClass}">${directRem}h left</span>
            </div>
            <div class="progress-bar"><div class="fill ${dClass}" style="width: ${dPct}%"></div></div>
        </div>
        <div class="stat-section">
            <div class="stat-meta">
                <span>INDIRECT</span>
                <span class="remaining-text ${iClass}">${indirectRem}h left</span>
            </div>
            <div class="progress-bar"><div class="fill ${iClass}" style="width: ${iPct}%"></div></div>
        </div>
        <button class="log-action-btn" onclick="openLogModal(${student.id})">+ Log Session</button>
    `;
    return card;
}