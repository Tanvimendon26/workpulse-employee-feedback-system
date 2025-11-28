// Global variables
let feedbackData = [];

// Initialize application
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize theme
    initTheme();
    
    // Initialize sample data if needed
    initSampleData();
    
    feedbackData = await loadFeedbackData();
    
    // Clear previous login data if requested
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('clearLogin') === 'true') {
        clearLoginData();
    }
    
    // Determine current page and initialize accordingly
    const currentPage = getCurrentPage();
    
    if (currentPage === 'index') {
        initLoginPage();
    } else if (currentPage === 'feedback') {
        initFeedbackPage();
    } else if (currentPage === 'dashboard') {
        initDashboardPage();
    }
});

// Helper Functions
function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('feedback.html')) {
        return 'feedback';
    } else if (path.includes('dashboard.html')) {
        return 'dashboard';
    } else {
        return 'index';
    }
}

async function loadFeedbackData() {
    try {
        const res = await fetch('api/getFeedback.php');
        const parsed = await res.json();
        return (parsed || []).map(item => {
            const rating = Number(item.rating) || 0;
            const msg = item.message || '';
            return {
                id: String(item.id || Date.now()),
                name: item.name || 'Anonymous',
                department: item.department || 'Unknown',
                rating: rating,
                questions: { workEnvironment: 0, genderEquality: 0, communication: 0, management: 0, growth: 0 },
                recommend: rating >= 4 ? 'Yes' : 'No',
                improvement: '',
                comments: msg,
                date: item.date || new Date().toISOString(),
                sentiment: analyzeSentiment(msg),
                status: 'Pending'
            };
        });
    } catch (err) {
        return [];
    }
}

function saveFeedbackData() {}

// Clear feedback data and update dashboard UI
function clearFeedbackData() {
    try {
        // Reset global array
        feedbackData = [];
        
        // Update dashboard UI
        updateDashboardStats();
        renderFeedbackTable();
        renderAnalytics();
        initCharts();
        initRecentHistory();
        
        // Update debug panel if it exists
        const debugPanel = document.getElementById('debug-panel');
        if (debugPanel) {
            showDebugPanel();
        }
        
        console.log('Feedback data cleared');
    } catch (err) {
        console.error('Error clearing feedback data:', err);
    }
}

function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
}

function showMessage(elementId, message, type = 'error') {
    console.log(`showMessage called: elementId=${elementId}, message=${message}, type=${type}`);
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = type === 'success' ? 'success-message' : 'error-message';
        element.style.display = 'block';
    } else {
        console.warn(`Element with id '${elementId}' not found. Falling back to alert.`);
        if (type === 'success') {
            alert(message);
        } else {
            console.error(`Message: ${message}`);
        }
    }
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function clearLoginData() {
    // Remove user credentials from local storage
    localStorage.removeItem('currentUser');
    
    // Clear any form fields if they exist
    const usernameField = document.getElementById('username');
    const passwordField = document.getElementById('password');
    
    if (usernameField) usernameField.value = '';
    if (passwordField) passwordField.value = '';
    
    console.log('Login data cleared successfully');
}

function initSampleData() {
    // Check if employee data exists, if not, initialize with sample data
    if (!localStorage.getItem('workpulse_employees')) {
        const sampleEmployees = [
            {
                id: '1',
                name: 'John Smith',
                email: 'john.smith@example.com',
                role: 'Software Engineer',
                department: 'Tech',
                joiningDate: '2023-01-15T00:00:00.000Z',
                status: 'Active',
                createdAt: new Date().toISOString()
            },
            {
                id: '2',
                name: 'Sarah Johnson',
                email: 'sarah.johnson@example.com',
                role: 'HR Manager',
                department: 'HR',
                joiningDate: '2022-05-10T00:00:00.000Z',
                status: 'Active',
                createdAt: new Date().toISOString()
            },
            {
                id: '3',
                name: 'Michael Brown',
                email: 'michael.brown@example.com',
                role: 'Sales Representative',
                department: 'Sales',
                joiningDate: '2023-03-22T00:00:00.000Z',
                status: 'On Leave',
                createdAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('workpulse_employees', JSON.stringify(sampleEmployees));
    }
    
    // Check if feedback data exists, if not, initialize with sample data
    if (!localStorage.getItem('workpulse_feedback')) {
        const sampleFeedback = [
            {
                id: '1',
                name: 'John Smith',
                department: 'Tech',
                rating: 4,
                workEnvironment: 'Good',
                managementSupport: 'Excellent',
                workLifeBalance: 'Good',
                equalityInclusion: 'Excellent',
                teamworkCommunication: 'Good',
                comments: 'Great place to work with supportive management.',
                date: '2023-06-15T10:30:00.000Z',
                sentiment: 'positive'
            },
            {
                id: '2',
                name: 'Sarah Johnson',
                department: 'HR',
                rating: 5,
                workEnvironment: 'Excellent',
                managementSupport: 'Excellent',
                workLifeBalance: 'Good',
                equalityInclusion: 'Excellent',
                teamworkCommunication: 'Excellent',
                comments: 'I love working here! The team is amazing and supportive.',
                date: '2023-07-22T14:15:00.000Z',
                sentiment: 'positive'
            },
            {
                id: '3',
                name: 'Michael Brown',
                department: 'Sales',
                rating: 3,
                workEnvironment: 'Average',
                managementSupport: 'Good',
                workLifeBalance: 'Poor',
                equalityInclusion: 'Good',
                teamworkCommunication: 'Average',
                comments: 'Work-life balance needs improvement, but overall decent workplace.',
                date: '2023-08-05T09:45:00.000Z',
                sentiment: 'neutral'
            }
        ];
        localStorage.setItem('workpulse_feedback', JSON.stringify(sampleFeedback));
    }
}

function initTheme() {
    const themeSwitch = document.getElementById('theme-switch');
    if (themeSwitch) {
        // Check if user has a theme preference
        const darkMode = localStorage.getItem('darkMode') === 'true';
        
        // Apply theme
        if (darkMode) {
            document.body.classList.add('dark-mode');
            themeSwitch.checked = true;
        }
        
        // Add event listener for theme toggle
        themeSwitch.addEventListener('change', function() {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
        });
    }
}

// Login Page Functions
function initLoginPage() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loginTab = document.getElementById('login-tab');
    const signupTab = document.getElementById('signup-tab');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    
    // Tab switching
    if (loginTab && signupTab) {
        loginTab.addEventListener('click', () => {
            loginTab.classList.add('active');
            signupTab.classList.remove('active');
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
        });
        
        signupTab.addEventListener('click', () => {
            signupTab.classList.add('active');
            loginTab.classList.remove('active');
            signupForm.style.display = 'block';
            loginForm.style.display = 'none';
        });
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const userType = document.getElementById('user-type').value;
    (async () => {
        try {
            const res = await fetch('api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, userType })
            });
            if (!res.ok) throw new Error('Login failed');
            const user = await res.json();
            localStorage.setItem('currentUser', JSON.stringify(user));
            if (user.userType === 'admin') {
                window.location.href = 'dashboard.html';
            } else {
                window.location.href = 'feedback.html';
            }
        } catch (err) {
            const errorElement = document.getElementById('login-error');
            errorElement.textContent = 'Invalid credentials. Please try again.';
            errorElement.style.display = 'block';
        }
    })();
}

function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('new-username').value.trim();
    const password = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const userType = document.getElementById('new-user-type').value;
    if (password !== confirmPassword) {
        showMessage('login-error', 'Passwords do not match!', 'error');
        return;
    }
    (async () => {
        try {
            const res = await fetch('api/signup.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, userType })
            });
            if (!res.ok) {
                const err = await res.json().catch(()=>({}));
                if (err && err.error === 'Username exists') {
                    showMessage('login-error', 'Username already exists!', 'error');
                    return;
                }
                throw new Error('Signup failed');
            }
            showMessage('login-error', 'Account created successfully! You can now login.', 'success');
            document.getElementById('login-tab').click();
        } catch (err) {
            showMessage('login-error', 'Signup failed or username exists.', 'error');
        }
    })();
}

function validateCredentials() { return false; }

// Feedback Page Functions
function initFeedbackPage() {
    // Check if user is logged in as employee
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser || currentUser.userType !== 'employee') {
        window.location.href = 'index.html';
        return;
    }
    
    // Set up logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Pre-fill name if available
    const nameField = document.getElementById('name');
    if (nameField && currentUser.username) {
        nameField.value = currentUser.username;
    }
    
    // Set up form submission
    const feedbackForm = document.getElementById('employee-feedback-form');
    if (feedbackForm) {
        feedbackForm.addEventListener('submit', handleFeedbackSubmission);
    }
    
    // Set up modal close buttons
    const closeButtons = document.querySelectorAll('.close-modal');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            document.getElementById('thank-you-modal').style.display = 'none';
        });
    });
}

function handleFeedbackSubmission(e) {
    e.preventDefault();
    
    try {
        // Get form data safely
        const nameEl = document.getElementById('name');
        const departmentEl = document.getElementById('department');
        const improvementEl = document.getElementById('improvement');
        const commentsEl = document.getElementById('comments');
        const anonymousEl = document.getElementById('anonymous');
        
        if (!nameEl || !departmentEl || !improvementEl || !commentsEl || !anonymousEl) {
            console.error('Required form elements not found');
            showMessage('feedback-message', 'Form is not fully loaded. Please refresh and try again.', 'error');
            return;
        }
        
        const name = nameEl.value;
        const department = departmentEl.value;
        const ratingEl = document.querySelector('input[name="rating"]:checked');
        const workEnvironmentEl = document.querySelector('input[name="work-environment"]:checked');
        const genderEqualityEl = document.querySelector('input[name="gender-equality"]:checked');
        const communicationEl = document.querySelector('input[name="communication"]:checked');
        const managementEl = document.querySelector('input[name="management"]:checked');
        const growthEl = document.querySelector('input[name="growth"]:checked');
        const recommendEl = document.querySelector('input[name="recommend"]:checked');
        const improvement = improvementEl.value;
        const comments = commentsEl.value;
        const anonymous = anonymousEl.checked;
        
        // Validate all required fields are selected
        if (!name || name.trim() === '') {
            showMessage('feedback-message', 'Please enter your name', 'error');
            return;
        }
        if (!department || department.trim() === '') {
            showMessage('feedback-message', 'Please select a department', 'error');
            return;
        }
        if (!ratingEl) {
            showMessage('feedback-message', 'Please select an overall rating', 'error');
            return;
        }
        if (!workEnvironmentEl) {
            showMessage('feedback-message', 'Please rate the work environment', 'error');
            return;
        }
        if (!genderEqualityEl) {
            showMessage('feedback-message', 'Please rate gender equality', 'error');
            return;
        }
        if (!communicationEl) {
            showMessage('feedback-message', 'Please rate team communication', 'error');
            return;
        }
        if (!managementEl) {
            showMessage('feedback-message', 'Please rate management support', 'error');
            return;
        }
        if (!growthEl) {
            showMessage('feedback-message', 'Please rate growth opportunities', 'error');
            return;
        }
        if (!recommendEl) {
            showMessage('feedback-message', 'Please answer if you would recommend the company', 'error');
            return;
        }
        
        const rating = ratingEl.value;
        const workEnvironment = workEnvironmentEl.value;
        const genderEquality = genderEqualityEl.value;
        const communication = communicationEl.value;
        const management = managementEl.value;
        const growth = growthEl.value;
        const recommend = recommendEl.value;

        // Default comments to a helpful placeholder if left empty so backend won't reject
        const messageToSend = (comments && comments.trim() !== '') ? comments.trim() : 'No comments provided';

        const payload = {
            name: anonymous ? 'Anonymous' : name,
            department: department,
            message: messageToSend,
            rating: parseInt(rating),
            date: new Date().toISOString()
        };
        
        (async () => {
            try {
                const res = await fetch('api/addFeedback.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(payload)
                });

                let body = null;
                try {
                    body = await res.json();
                } catch (parseErr) {
                    console.error('Failed to parse JSON from addFeedback response', parseErr);
                }

                // If server returned JSON with success flag, use it. Otherwise, show status.
                if (!res.ok || !body || body.success !== true) {
                    const serverMsg = (body && body.error) ? body.error : `Server responded with status ${res.status}`;
                    console.error('addFeedback error:', res.status, body);
                    showMessage('feedback-message', `Submit failed: ${serverMsg}`, 'error');
                    return;
                }

                // Success path - show thank you modal and reset form
                console.log('Feedback submitted successfully!');
                const thankYouModal = document.getElementById('thank-you-modal');
                if (thankYouModal) {
                    thankYouModal.style.display = 'block';
                } else {
                    console.warn('Thank you modal not found');
                    alert('Thank you for your feedback!');
                }
                
                // Reset form
                if (e && e.target && e.target.reset) {
                    e.target.reset();
                }
                
                // Try to update dashboard if it exists (only on dashboard page)
                try {
                    feedbackData = await loadFeedbackData();
                    if (document.getElementById('feedback-table-body')) {
                        updateDashboardStats();
                        renderFeedbackTable();
                        renderAnalytics();
                        initCharts();
                        initRecentHistory();
                    }
                } catch (dashErr) {
                    console.log('Dashboard components not available (likely on feedback page)', dashErr);
                }
            } catch (err) {
                console.error('Unexpected error submitting feedback', err);
                showMessage('feedback-message', `Submit failed: ${err.message || err}`, 'error');
            }
        })();
    } catch (err) {
        console.error('Error in handleFeedbackSubmission:', err);
        showMessage('feedback-message', `Error: ${err.message}`, 'error');
    }
}

function analyzeSentiment(text) {
    if (!text) return 'neutral';
    
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'happy', 'satisfied', 'enjoy', 'positive', 'helpful', 'impressive', 'love', 'best', 'better', 'improved'];
    
    const negativeWords = ['bad', 'poor', 'terrible', 'awful', 'horrible', 'disappointing', 'unhappy', 'dissatisfied', 'negative', 'useless', 'worst', 'worse', 'difficult', 'hard', 'problem', 'issue', 'complaint'];
    
    text = text.toLowerCase();
    
    let positiveCount = 0;
    let negativeCount = 0;
    
    positiveWords.forEach(word => {
        if (text.includes(word)) positiveCount++;
    });
    
    negativeWords.forEach(word => {
        if (text.includes(word)) negativeCount++;
    });
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
}

// Dashboard Page Functions
async function initDashboardPage() {
    try {
        // Check if user is logged in as admin
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        console.log('initDashboardPage: currentUser=', currentUser);
        if (!currentUser || currentUser.userType !== 'admin') {
            console.warn('initDashboardPage: not logged in as admin -> redirecting to index.html');
            window.location.href = 'index.html';
            return;
        }

        // Set up logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }

        feedbackData = await loadFeedbackData();
        console.log('Dashboard loaded feedback count:', feedbackData.length);

        // Initialize dashboard components
        updateDashboardStats();
        renderFeedbackTable();
        renderAnalytics();
        initFilters();
        initCharts();
        initRecentHistory();

        window.addEventListener('focus', async () => {
            feedbackData = await loadFeedbackData();
            updateDashboardStats();
            renderFeedbackTable();
            initCharts();
            initRecentHistory();
        });

    // show small on-page debug panel for quick verification
    showDebugPanel();
    console.log('initDashboardPage: initialization complete');
    } catch (err) {
        console.error('initDashboardPage error:', err);
    }

    // Employee Management wiring
    renderEmployeesTable(getEmployees());

    const addForm = document.getElementById('employee-add-form');
    if (addForm) addForm.addEventListener('submit', handleEmployeeAddSubmit);

    const editForm = document.getElementById('employee-edit-form');
    if (editForm) editForm.addEventListener('submit', handleEmployeeEditSubmit);

    const cancelEditBtn = document.getElementById('employee-cancel-edit-btn');
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', hideEmployeeEditPanel);

    const searchBtn = document.getElementById('employee-search-btn');
    if (searchBtn) searchBtn.addEventListener('click', handleEmployeeSearch);

    const searchInput = document.getElementById('employee-search-input');
    if (searchInput) searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') handleEmployeeSearch();
    });

    // Table action buttons via event delegation
    const tableBody = document.getElementById('employees-table-body');
    if (tableBody) {
        tableBody.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const action = btn.getAttribute('data-action');
            const id = btn.getAttribute('data-id');
            if (action === 'edit') {
                startEmployeeEdit(id);
            } else if (action === 'delete') {
                deleteEmployee(id);
            }
        });

        tableBody.addEventListener('change', (e) => {
            const select = e.target.closest('select.status-select');
            if (!select) return;
            const id = select.getAttribute('data-id');
            const status = select.value;
            const employees = getEmployees();
            const idx = employees.findIndex(emp => emp.id === id);
            if (idx !== -1) {
                employees[idx] = { ...employees[idx], status, updatedAt: new Date().toISOString() };
                saveEmployees(employees);
                renderEmployeesTable(employees);
                updateDashboardStats();
            }
        });
    }
    
    // Set up clear data button
    const clearDataBtn = document.getElementById('clear-data-btn');
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all feedback data? This action cannot be undone.')) {
                clearFeedbackData();
            }
        });
    }
    
    // Set up all export buttons (PDF only)
    
    const exportPdfBtn = document.getElementById('export-pdf-btn');
    if (exportPdfBtn) {
        // Export the feedback summary/report as a PDF using exportToPDF()
        exportPdfBtn.addEventListener('click', () => {
            if (feedbackData.length === 0) {
                alert('No feedback data available to export');
                return;
            }
            exportToPDF();
        });
    }

    // Employee management export buttons (PDF only)
    const exportEmployeesPdfBtn = document.getElementById('export-employees-pdf');
    if (exportEmployeesPdfBtn) {
        exportEmployeesPdfBtn.addEventListener('click', () => {
            exportTableToPDF('#employee-management table.data-table', 'Employee Directory', `workpulse_employees_${new Date().toISOString().split('T')[0]}.pdf`);
        });
    }
    
    // Set up modal close buttons
    const closeButtons = document.querySelectorAll('.close-modal, .close');
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                modal.style.display = 'none';
            });
        });
    });

    // Populate recent feedback section dynamically if data exists
    renderRecentFeedback();
}

function initTabNavigation() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button
            button.classList.add('active');
            
            // Show corresponding content
            const tabId = button.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

function updateDashboardStats() {
    // Calculate stats
    const totalFeedback = feedbackData.length;
    
    // Calculate average overall rating
    let totalRating = 0;
    feedbackData.forEach(item => {
        totalRating += item.rating;
    });
    
    const avgRating = totalFeedback > 0 ? (totalRating / totalFeedback).toFixed(1) : 0;
    
    // Calculate average for each question category
    let totalWorkEnv = 0, totalGenderEq = 0, totalComm = 0, totalMgmt = 0, totalGrowth = 0;
    
    feedbackData.forEach(item => {
        totalWorkEnv += item.questions.workEnvironment;
        totalGenderEq += item.questions.genderEquality;
        totalComm += item.questions.communication;
        totalMgmt += item.questions.management;
        totalGrowth += item.questions.growth;
    });
    
    // Calculate recommendation rate
    const recommendCount = feedbackData.filter(item => item.recommend === 'Yes').length;
    const recommendRate = totalFeedback > 0 ? Math.round((recommendCount / totalFeedback) * 100) : 0;
    
    // Update UI
    document.getElementById('total-feedback').textContent = totalFeedback;
    document.getElementById('average-rating').textContent = avgRating;

    // Update employee count from localStorage employees
    const totalEmployeesEl = document.getElementById('total-employees');
    if (totalEmployeesEl) {
        const employees = getEmployees();
        totalEmployeesEl.textContent = employees.length;
    }
}

function renderFeedbackTable(data = feedbackData) {
    const tableBody = document.getElementById('feedback-table-body');
    if (!tableBody) return;
    
    // Clear table
    tableBody.innerHTML = '';
    
    // Check if there's data
    if (data.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="7" class="no-data">No feedback data available</td>';
        tableBody.appendChild(row);
        return;
    }
    
    // Sort data by date (newest first)
    const sortedData = [...data].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Add rows
    sortedData.forEach(item => {
        const row = document.createElement('tr');
        
        const sentimentClass = `sentiment-tag ${item.sentiment}`;
        const sentimentText = item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1);
        
        // Set default status if not present
        if (!item.status) {
            item.status = 'Pending';
        }
        
        const statusClass = item.status === 'Resolved' ? 'status-resolved' : 'status-pending';
        
        row.innerHTML = `
            <td>${formatDate(item.date)}</td>
            <td>${item.name}</td>
            <td>${item.department}</td>
            <td>${item.rating}/5</td>
            <td><span class="${sentimentClass}">${sentimentText}</span></td>
            <td>
                <select class="status-select form-control" data-id="${item.id}">
                    <option value="Pending" ${item.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Resolved" ${item.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                </select>
            </td>
            <td>
                <button class="btn btn-small" onclick="viewFeedbackDetail('${item.id}')">View</button>
                <button class="btn btn-small btn-danger" onclick="deleteFeedback('${item.id}')">Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

function viewFeedbackDetail(id) {
    const feedback = feedbackData.find(item => item.id === id);
    if (!feedback) return;
    
    const modalContent = document.getElementById('feedback-detail');
    modalContent.innerHTML = `
        <h3>Feedback Details</h3>
        <div class="feedback-detail-grid">
            <div class="detail-item">
                <span class="detail-label">Name:</span>
                <span class="detail-value">${feedback.name}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Department:</span>
                <span class="detail-value">${feedback.department}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Date:</span>
                <span class="detail-value">${formatDate(feedback.date)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Overall Rating:</span>
                <span class="detail-value">${feedback.rating}/5</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Would Recommend:</span>
                <span class="detail-value">${feedback.recommend}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Sentiment:</span>
                <span class="detail-value ${feedback.sentiment}">${feedback.sentiment.charAt(0).toUpperCase() + feedback.sentiment.slice(1)}</span>
            </div>
        </div>
        
        <h4>Detailed Ratings</h4>
        <div class="ratings-grid">
            <div class="rating-item">
                <span class="rating-label">Work Environment:</span>
                <span class="rating-value">${feedback.questions.workEnvironment}/5</span>
            </div>
            <div class="rating-item">
                <span class="rating-label">Gender Equality:</span>
                <span class="rating-value">${feedback.questions.genderEquality}/5</span>
            </div>
            <div class="rating-item">
                <span class="rating-label">Team Communication:</span>
                <span class="rating-value">${feedback.questions.communication}/5</span>
            </div>
            <div class="rating-item">
                <span class="rating-label">Management Support:</span>
                <span class="rating-value">${feedback.questions.management}/5</span>
            </div>
            <div class="rating-item">
                <span class="rating-label">Growth Opportunities:</span>
                <span class="rating-value">${feedback.questions.growth}/5</span>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>Area for Improvement</h4>
            <p>${feedback.improvement || 'None specified'}</p>
        </div>
        
        <div class="detail-section">
            <h4>Comments</h4>
            <p>${feedback.comments || 'No comments provided'}</p>
        </div>
    `;
    
    document.getElementById('feedback-modal').style.display = 'block';
}

function deleteFeedback(id) {
    if (confirm('Are you sure you want to delete this feedback?')) {
        (async () => {
            try {
                const res = await fetch(`api/deleteFeedback.php?id=${encodeURIComponent(id)}`);
                const ok = await res.json();
                if (!ok.success) throw new Error('Delete failed');
            } catch {}
            feedbackData = await loadFeedbackData();
            updateDashboardStats();
            renderFeedbackTable();
            renderAnalytics();
        })();
    }
}

function initFilters() {
    // Department filter
    const departmentFilter = document.getElementById('filter-department');
    if (departmentFilter) {
        departmentFilter.addEventListener('change', applyFilters);
    }
    
    // Rating filter
    const ratingFilter = document.getElementById('filter-rating');
    if (ratingFilter) {
        ratingFilter.addEventListener('change', applyFilters);
    }
    
    // Gender equality filter
    const equalityFilter = document.getElementById('filter-equality');
    if (equalityFilter) {
        equalityFilter.addEventListener('change', applyFilters);
    }
    
    // Search functionality
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    
    if (searchBtn && searchInput) {
        searchBtn.addEventListener('click', (e) => { e.preventDefault(); applyFilters(); });
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                applyFilters();
            }
        });
    }
}

function applyFilters() {
    const departmentFilter = (document.getElementById('filter-department')?.value) || 'all';
    const ratingFilter = (document.getElementById('filter-rating')?.value) || 'all';
    const equalityFilter = (document.getElementById('filter-equality')?.value) || 'all';
    const statusFilter = (document.getElementById('filter-status')?.value) || 'all';
    const searchTerm = ((document.getElementById('search-input')?.value) || '').toLowerCase().trim();
    
    let filteredData = [...feedbackData];
    
    // Apply department filter
    if (departmentFilter !== 'all') {
        filteredData = filteredData.filter(item => item.department === departmentFilter);
    }
    
    // Apply rating filter
    if (ratingFilter !== 'all') {
        const minRating = parseInt(ratingFilter);
        filteredData = filteredData.filter(item => item.rating >= minRating);
    }
    
    // Apply gender equality filter
    if (equalityFilter !== 'all') {
        const minEquality = parseInt(equalityFilter);
        filteredData = filteredData.filter(item => item.questions.genderEquality >= minEquality);
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
        filteredData = filteredData.filter(item => item.status === statusFilter);
    }
    
    // Apply search filter
    if (searchTerm) {
        filteredData = filteredData.filter(item => {
            return (
                item.name.toLowerCase().includes(searchTerm) ||
                item.comments?.toLowerCase().includes(searchTerm) ||
                item.department.toLowerCase().includes(searchTerm)
            );
        });
    }
    
    // Update table with filtered data
    renderFeedbackTable(filteredData);
}

function renderAnalytics() {
    renderDepartmentAnalytics();
    renderSatisfactionAnalytics();
    renderCharts();
}

function renderDepartmentAnalytics() {
    const departmentAnalytics = document.getElementById('department-analytics');
    if (!departmentAnalytics) return;
    
    // Clear previous content
    departmentAnalytics.innerHTML = '';
    
    if (feedbackData.length === 0) {
        departmentAnalytics.innerHTML = '<p>No data available</p>';
        return;
    }
    
    // Group feedback by department
    const departments = {};
    feedbackData.forEach(item => {
        if (!departments[item.department]) {
            departments[item.department] = {
                count: 0,
                totalRating: 0
            };
        }
        
        departments[item.department].count++;
        departments[item.department].totalRating += item.rating;
    });
    
    // Create analytics cards for each department
    Object.keys(departments).forEach(dept => {
        const avgRating = (departments[dept].totalRating / departments[dept].count).toFixed(1);
        const percentage = (avgRating / 5) * 100;
        
        const card = document.createElement('div');
        card.className = 'analytic-card';
        
        card.innerHTML = `
            <h4>${dept}</h4>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${percentage}%"></div>
            </div>
            <div class="progress-value">${avgRating}/5 (${departments[dept].count} responses)</div>
        `;
        
        departmentAnalytics.appendChild(card);
    });
}

function renderSatisfactionAnalytics() {
    const satisfactionAnalytics = document.getElementById('satisfaction-analytics');
    if (!satisfactionAnalytics) return;
    
    // Clear previous content
    satisfactionAnalytics.innerHTML = '';
    
    if (feedbackData.length === 0) {
        satisfactionAnalytics.innerHTML = '<p>No data available</p>';
        return;
    }
    
    // Calculate average scores for each question
    const questionTotals = {
        workEnvironment: 0,
        genderEquality: 0,
        communication: 0,
        management: 0,
        growth: 0
    };
    
    feedbackData.forEach(item => {
        questionTotals.workEnvironment += item.questions.workEnvironment;
        questionTotals.genderEquality += item.questions.genderEquality;
        questionTotals.communication += item.questions.communication;
        questionTotals.management += item.questions.management;
        questionTotals.growth += item.questions.growth;
    });
    
    const questionLabels = {
        workEnvironment: 'Work Environment',
        genderEquality: 'Gender Equality',
        communication: 'Team Communication',
        management: 'Management Support',
        growth: 'Growth Opportunities'
    };
    
    // Create analytics cards for each question
    Object.keys(questionTotals).forEach(question => {
        const avgScore = (questionTotals[question] / feedbackData.length).toFixed(1);
        const percentage = (avgScore / 5) * 100;
        
        const card = document.createElement('div');
        card.className = 'analytic-card';
        
        card.innerHTML = `
            <h4>${questionLabels[question]}</h4>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${percentage}%"></div>
            </div>
            <div class="progress-value">${avgScore}/5</div>
        `;
        
        satisfactionAnalytics.appendChild(card);
    });
    
    // Add recommend rate card
    const recommendCount = feedbackData.filter(item => item.recommend === 'Yes').length;
    const recommendRate = Math.round((recommendCount / feedbackData.length) * 100);
    
    const recommendCard = document.createElement('div');
    recommendCard.className = 'analytic-card';
    
    recommendCard.innerHTML = `
        <h4>Would Recommend Company</h4>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${recommendRate}%"></div>
        </div>
        <div class="progress-value">${recommendRate}% said Yes</div>
    `;
    
    satisfactionAnalytics.appendChild(recommendCard);
}

// Chart rendering functions
function renderCharts() {
    renderFeedbackTrendsChart();
    renderDepartmentRatingsChart();
    renderSatisfactionTrendsChart();
    renderEnvironmentManagementChart();
    renderEqualityInclusionChart();
    renderTeamworkCommunicationChart();
}

function renderFeedbackTrendsChart() {
    const ctx = document.getElementById('feedbackTrendsChart');
    if (!ctx) return;

    // Group feedback by month
    const monthlyData = {};
    feedbackData.forEach(item => {
        const date = new Date(item.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = { count: 0, totalRating: 0 };
        }
        monthlyData[monthKey].count++;
        monthlyData[monthKey].totalRating += item.rating;
    });

    const labels = Object.keys(monthlyData).sort();
    const counts = labels.map(key => monthlyData[key].count);
    const avgRatings = labels.map(key => (monthlyData[key].totalRating / monthlyData[key].count).toFixed(1));

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Feedback Count',
                data: counts,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                yAxisID: 'y'
            }, {
                label: 'Average Rating',
                data: avgRatings,
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)',
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: {
                        drawOnChartArea: false,
                    },
                }
            }
        }
    });
}

function renderDepartmentRatingsChart() {
    const ctx = document.getElementById('departmentRatingsChart');
    if (!ctx) return;

    // Group by department
    const deptData = {};
    feedbackData.forEach(item => {
        if (!deptData[item.department]) {
            deptData[item.department] = { count: 0, totalRating: 0 };
        }
        deptData[item.department].count++;
        deptData[item.department].totalRating += item.rating;
    });

    const labels = Object.keys(deptData);
    const avgRatings = labels.map(dept => (deptData[dept].totalRating / deptData[dept].count).toFixed(1));

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Average Rating',
                data: avgRatings,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 205, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)',
                    'rgba(255, 159, 64, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

function renderSatisfactionTrendsChart() {
    const ctx = document.getElementById('satisfactionTrendsChart');
    if (!ctx) return;

    // Calculate satisfaction trends over time
    const monthlyData = {};
    feedbackData.forEach(item => {
        const date = new Date(item.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
                workEnv: 0, gender: 0, comm: 0, mgmt: 0, growth: 0, count: 0
            };
        }
        
        monthlyData[monthKey].workEnv += item.questions.workEnvironment;
        monthlyData[monthKey].gender += item.questions.genderEquality;
        monthlyData[monthKey].comm += item.questions.communication;
        monthlyData[monthKey].mgmt += item.questions.management;
        monthlyData[monthKey].growth += item.questions.growth;
        monthlyData[monthKey].count++;
    });

    const labels = Object.keys(monthlyData).sort();
    const workEnvData = labels.map(key => (monthlyData[key].workEnv / monthlyData[key].count).toFixed(1));
    const mgmtData = labels.map(key => (monthlyData[key].mgmt / monthlyData[key].count).toFixed(1));

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Work Environment',
                data: workEnvData,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)'
            }, {
                label: 'Management Support',
                data: mgmtData,
                borderColor: 'rgb(255, 99, 132)',
                backgroundColor: 'rgba(255, 99, 132, 0.2)'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

function renderEnvironmentManagementChart() {
    const ctx = document.getElementById('environmentManagementChart');
    if (!ctx) return;

    // Calculate averages
    let workEnvTotal = 0, mgmtTotal = 0;
    feedbackData.forEach(item => {
        workEnvTotal += item.questions.workEnvironment;
        mgmtTotal += item.questions.management;
    });

    const workEnvAvg = feedbackData.length > 0 ? (workEnvTotal / feedbackData.length).toFixed(1) : 0;
    const mgmtAvg = feedbackData.length > 0 ? (mgmtTotal / feedbackData.length).toFixed(1) : 0;

    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Work Environment', 'Management Support'],
            datasets: [{
                label: 'Average Scores',
                data: [workEnvAvg, mgmtAvg],
                backgroundColor: 'rgba(54, 162, 235, 0.2)',
                borderColor: 'rgb(54, 162, 235)',
                pointBackgroundColor: 'rgb(54, 162, 235)'
            }]
        },
        options: {
            responsive: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

function renderEqualityInclusionChart() {
    const ctx = document.getElementById('equalityInclusionChart');
    if (!ctx) return;

    // Calculate gender equality scores by department
    const deptEquality = {};
    feedbackData.forEach(item => {
        if (!deptEquality[item.department]) {
            deptEquality[item.department] = { total: 0, count: 0 };
        }
        deptEquality[item.department].total += item.questions.genderEquality;
        deptEquality[item.department].count++;
    });

    const labels = Object.keys(deptEquality);
    const avgScores = labels.map(dept => (deptEquality[dept].total / deptEquality[dept].count).toFixed(1));

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: avgScores,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 205, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)',
                    'rgba(255, 159, 64, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true
        }
    });
}

function renderTeamworkCommunicationChart() {
    const ctx = document.getElementById('teamworkCommunicationChart');
    if (!ctx) return;

    // Calculate communication and growth scores
    let commTotal = 0, growthTotal = 0;
    feedbackData.forEach(item => {
        commTotal += item.questions.communication;
        growthTotal += item.questions.growth;
    });

    const commAvg = feedbackData.length > 0 ? (commTotal / feedbackData.length).toFixed(1) : 0;
    const growthAvg = feedbackData.length > 0 ? (growthTotal / feedbackData.length).toFixed(1) : 0;

    new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: ['Team Communication', 'Growth Opportunities'],
            datasets: [{
                data: [commAvg, growthAvg],
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(75, 192, 192, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 5
                }
            }
        }
    });
}

// Export functions
function exportFeedbackData(format = 'json') {
    if (format === 'csv') {
        exportToCSV();
    } else if (format === 'pdf') {
        exportToPDF();
    } else {
        exportToJSON();
    }
}

function exportToJSON() {
    const dataStr = JSON.stringify(feedbackData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workpulse_feedback_${new Date().toISOString().split('T')[0]}.json`;
    
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

function exportToCSV() {
    if (feedbackData.length === 0) {
        alert('No data to export');
        return;
    }

    const headers = [
        'Date', 'Name', 'Department', 'Overall Rating', 'Work Environment', 
        'Gender Equality', 'Communication', 'Management', 'Growth', 
        'Recommend', 'Improvement Area', 'Comments', 'Sentiment'
    ];

    const csvContent = [
        headers.join(','),
        ...feedbackData.map(item => [
            item.date,
            `"${item.name}"`,
            `"${item.department}"`,
            item.rating,
            item.questions.workEnvironment,
            item.questions.genderEquality,
            item.questions.communication,
            item.questions.management,
            item.questions.growth,
            item.recommend,
            `"${item.improvement || ''}"`,
            `"${item.comments || ''}"`,
            item.sentiment
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workpulse_feedback_${new Date().toISOString().split('T')[0]}.csv`;
    
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

function exportToPDF() {
    if (feedbackData.length === 0) {
        alert('No data to export');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Title
    doc.setFontSize(20);
    doc.text('WorkPulse Feedback Report', 20, 20);
    
    // Date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
    
    // Summary stats
    const totalFeedback = feedbackData.length;
    const avgRating = (feedbackData.reduce((sum, item) => sum + item.rating, 0) / totalFeedback).toFixed(1);
    const recommendRate = Math.round((feedbackData.filter(item => item.recommend === 'Yes').length / totalFeedback) * 100);
    
    doc.text(`Total Feedback: ${totalFeedback}`, 20, 50);
    doc.text(`Average Rating: ${avgRating}/5`, 20, 60);
    doc.text(`Recommendation Rate: ${recommendRate}%`, 20, 70);
    
    // Department breakdown
    doc.setFontSize(14);
    doc.text('Department Breakdown:', 20, 90);
    
    const deptData = {};
    feedbackData.forEach(item => {
        if (!deptData[item.department]) {
            deptData[item.department] = { count: 0, totalRating: 0 };
        }
        deptData[item.department].count++;
        deptData[item.department].totalRating += item.rating;
    });
    
    let yPos = 105;
    doc.setFontSize(10);
    Object.keys(deptData).forEach(dept => {
        const avgDeptRating = (deptData[dept].totalRating / deptData[dept].count).toFixed(1);
        doc.text(`${dept}: ${deptData[dept].count} responses, Avg: ${avgDeptRating}/5`, 25, yPos);
        yPos += 10;
    });
    
    // Insert charts (if present) by capturing canvas elements and embedding them as images
    const chartIds = [
        'feedbackTrendsChart', 'departmentRatingsChart', 'satisfactionTrendsChart',
        'environmentManagementChart', 'equalityInclusionChart', 'teamworkCommunicationChart',
        // alternate IDs used elsewhere
        'department-chart', 'sentiment-chart', 'ratings-chart', 'feedback-trends'
    ];

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let cursorY = yPos + 10;

    for (const id of chartIds) {
        const canvas = document.getElementById(id);
        if (!canvas) continue;

        try {
            const imgData = canvas.toDataURL('image/png', 1.0);

            // calculate image display size to fit page width with margins
            const imgProps = { width: canvas.width, height: canvas.height };
            const maxWidth = pageWidth - margin * 2;
            const ratio = imgProps.height / imgProps.width;
            const dispWidth = Math.min(maxWidth, imgProps.width);
            const dispHeight = dispWidth * ratio;

            // if not enough space on current page, add a new page
            if (cursorY + dispHeight + margin > pageHeight) {
                doc.addPage();
                cursorY = margin;
            }

            // Add a small title for the chart
            doc.setFontSize(12);
            doc.text(`Chart: ${id}`, margin, cursorY);
            cursorY += 8;

            doc.addImage(imgData, 'PNG', margin, cursorY, dispWidth, dispHeight);
            cursorY += dispHeight + 12;
        } catch (err) {
            console.warn('Failed to add chart', id, err);
        }
    }

    // Save PDF
    doc.save(`workpulse_report_${new Date().toISOString().split('T')[0]}.pdf`);
}

// Generic table export helpers
function exportTableToCSV(tableSelector, filename = 'table.csv') {
    const table = document.querySelector(tableSelector);
    if (!table) {
        alert('Table not found for export');
        return;
    }

    const rows = Array.from(table.querySelectorAll('tr'));
    const csv = rows.map(row => {
        const cells = Array.from(row.querySelectorAll('th, td'));
        return cells.map(cell => {
            let text = cell.textContent.trim().replace(/\s+/g, ' ');
            text = text.replace(/\s*★|\s*\bstar\b[^]*/gi, '').trim();
            if (text.includes(',')) {
                return `"${text.replace(/"/g, '""')}"`;
            }
            return text;
        }).join(',');
    }).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

function exportTableToPDF(tableSelector, title = 'Table Export', filename = 'table.pdf') {
    const table = document.querySelector(tableSelector);
    if (!table) {
        alert('Table not found for export');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Title
    doc.setFontSize(16);
    doc.text(title, 20, 20);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 28);

    let y = 40;
    const lineHeight = 6;
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginBottom = 20;

    const rows = Array.from(table.querySelectorAll('tr'));
    rows.forEach((row) => {
        const cells = Array.from(row.querySelectorAll('th, td'));
        let x = 20;
        cells.forEach((cell) => {
            let text = cell.textContent.trim().replace(/\s+/g, ' ');
            text = text.replace(/\s*★|\s*\bstar\b[^]*/gi, '').trim();
            doc.text(String(text), x, y);
            x += 45;
        });
        y += lineHeight;

        if (y > pageHeight - marginBottom) {
            doc.addPage();
            y = 20;
        }
    });

    doc.save(filename);
}

function renderRecentFeedback() {
    // Dashboard uses id="recent-feedback" for the recent list container.
    const container = document.getElementById('recent-feedback');
    if (!container) return;

    if (feedbackData.length === 0) {
        container.innerHTML = '<div class="empty-state">No recent feedback available</div>';
        return;
    }

    container.innerHTML = '';
    const sorted = [...feedbackData].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    sorted.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'feedback-card';
        card.innerHTML = `
            <div class="feedback-header">
                <span class="feedback-date">${formatDate(item.date)}</span>
                <span class="feedback-rating">${item.rating} <i class="fas fa-star"></i></span>
            </div>
            <div class="feedback-body">
                <h4>${item.name} - ${item.department}</h4>
                <p>${item.comments || 'No comments provided.'}</p>
            </div>
            <div class="feedback-footer">
                <span class="feedback-sentiment ${item.sentiment}">${item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}</span>
                <button class="btn-sm view-feedback" onclick="viewFeedbackDetail('${item.id}')">View Details</button>
            </div>`;
        container.appendChild(card);
    });
}

// Small debug panel inserted into dashboard to help with quick checks (visible on page)
function showDebugPanel() {
    try {
        const existing = document.getElementById('debug-panel');
        if (existing) existing.remove();

        const panel = document.createElement('div');
        panel.id = 'debug-panel';
        panel.style.cssText = 'position:fixed;right:12px;bottom:12px;background:#fff;border:1px solid #ddd;padding:8px 12px;border-radius:6px;box-shadow:0 2px 8px rgba(0,0,0,0.12);z-index:9999;font-size:13px;color:#333;';
        const currentUser = localStorage.getItem('currentUser') || 'null';
        const feedbackCount = (JSON.parse(localStorage.getItem('workpulse_feedback') || '[]')).length;
        panel.innerHTML = `<strong>Debug</strong><div>currentUser: <code>${escapeHtml(currentUser)}</code></div><div>feedback: <strong>${feedbackCount}</strong></div>`;
        document.body.appendChild(panel);
    } catch (err) {
        console.warn('showDebugPanel error', err);
    }
}

// =========================
// Employee Management Logic
// =========================

function getEmployees() {
    try {
        const raw = localStorage.getItem('workpulse_employees');
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveEmployees(list) {
    localStorage.setItem('workpulse_employees', JSON.stringify(list));
}

function renderEmployeesTable(list = getEmployees()) {
    const tbody = document.getElementById('employees-table-body');
    if (!tbody) return;

    if (!list.length) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;">No employees found.</td></tr>`;
        return;
    }

    tbody.innerHTML = list.map(emp => {
        // Calculate performance rating from feedback
        const employeeFeedback = feedbackData.filter(fb => fb.name === emp.name);
        let performanceRating = 0;
        if (employeeFeedback.length > 0) {
            performanceRating = (employeeFeedback.reduce((sum, fb) => sum + fb.rating, 0) / employeeFeedback.length).toFixed(1);
        }
        
        // Generate star display for rating
        const stars = performanceRating > 0 
            ? `${performanceRating} ★` 
            : 'No ratings';
            
        return `
        <tr>
            <td>${escapeHtml(emp.name)}</td>
            <td>${escapeHtml(emp.email)}</td>
            <td>${escapeHtml(emp.role)}</td>
            <td>${escapeHtml(emp.department)}</td>
            <td>${escapeHtml(formatDate(emp.joiningDate))}</td>
            <td>
                <select class="form-control status-select" data-id="${emp.id}">
                    <option value="Active" ${emp.status === 'Active' ? 'selected' : ''}>Active</option>
                    <option value="On Leave" ${emp.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
                    <option value="Resigned" ${emp.status === 'Resigned' ? 'selected' : ''}>Resigned</option>
                </select>
            </td>
            <td><span class="rating-display">${stars}</span></td>
            <td>
                <button class="btn btn-secondary" data-action="edit" data-id="${emp.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-secondary" data-action="delete" data-id="${emp.id}"><i class="fas fa-trash"></i> Delete</button>
            </td>
        </tr>
    `}).join('');
}

function handleEmployeeAddSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('employee-name').value.trim();
    const email = document.getElementById('employee-email').value.trim();
    const role = document.getElementById('employee-role').value.trim();
    const department = document.getElementById('employee-department').value;
    const joiningDate = document.getElementById('employee-joining').value;
    const status = document.getElementById('employee-status').value;

    if (!name || !email || !role || !department || !joiningDate || !status) return;

    const employees = getEmployees();
    if (employees.some(emp => emp.email.toLowerCase() === email.toLowerCase())) {
        alert('An employee with this email already exists.');
        return;
    }

    const newEmp = {
        id: Date.now().toString(),
        name,
        email,
        role,
        department,
        joiningDate: new Date(joiningDate).toISOString(),
        status,
        createdAt: new Date().toISOString()
    };

    employees.push(newEmp);
    saveEmployees(employees);
    renderEmployeesTable(employees);
    updateDashboardStats();
    e.target.reset();
}

function startEmployeeEdit(id) {
    const emp = getEmployees().find(e => e.id === id);
    if (!emp) return;

    document.getElementById('edit-employee-id').value = emp.id;
    document.getElementById('edit-employee-name').value = emp.name;
    document.getElementById('edit-employee-email').value = emp.email;
    document.getElementById('edit-employee-role').value = emp.role;
    document.getElementById('edit-employee-department').value = emp.department;
    document.getElementById('edit-employee-joining').value = emp.joiningDate ? emp.joiningDate.split('T')[0] : '';
    document.getElementById('edit-employee-status').value = emp.status || 'Active';

    showEmployeeEditPanel();
}

function handleEmployeeEditSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('edit-employee-id').value;
    const name = document.getElementById('edit-employee-name').value.trim();
    const email = document.getElementById('edit-employee-email').value.trim();
    const role = document.getElementById('edit-employee-role').value.trim();
    const department = document.getElementById('edit-employee-department').value;
    const joiningDate = document.getElementById('edit-employee-joining').value;
    const status = document.getElementById('edit-employee-status').value;

    if (!id || !name || !email || !role || !department || !joiningDate || !status) return;

    const employees = getEmployees();

    if (employees.some(emp => emp.id !== id && emp.email.toLowerCase() === email.toLowerCase())) {
        alert('Another employee already uses this email.');
        return;
    }

    const idx = employees.findIndex(emp => emp.id === id);
    if (idx === -1) return;

    employees[idx] = {
        ...employees[idx],
        name, email, role, department,
        joiningDate: new Date(joiningDate).toISOString(),
        status,
        updatedAt: new Date().toISOString()
    };

    saveEmployees(employees);
    renderEmployeesTable(employees);
    updateDashboardStats();
    hideEmployeeEditPanel();
}

function deleteEmployee(id) {
    if (!confirm('Delete this employee?')) return;
    const employees = getEmployees().filter(emp => emp.id !== id);
    saveEmployees(employees);
    renderEmployeesTable(employees);
    updateDashboardStats();
}

function handleEmployeeSearch() {
    const q = (document.getElementById('employee-search-input')?.value || '').trim().toLowerCase();
    const employees = getEmployees();
    if (!q) {
        renderEmployeesTable(employees);
        return;
    }
    const filtered = employees.filter(emp => {
        return [emp.name, emp.email, emp.role, emp.department, emp.status]
            .some(val => (val || '').toLowerCase().includes(q));
    });
    renderEmployeesTable(filtered);
}

function showEmployeeEditPanel() {
    const panel = document.getElementById('employee-edit-panel');
    if (panel) panel.style.display = 'block';
}

function hideEmployeeEditPanel() {
    const panel = document.getElementById('employee-edit-panel');
    if (panel) panel.style.display = 'none';
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Dashboard Charts and Recent History Functions
function initCharts() {
    // Department Distribution Chart
    const deptChart = document.getElementById('department-chart');
    if (deptChart) {
        // Destroy existing chart instance on this canvas if present
        const existingDept = Chart.getChart(deptChart);
        if (existingDept) existingDept.destroy();
        const employees = getEmployees();
        const departments = {};
        
        employees.forEach(emp => {
            if (!departments[emp.department]) {
                departments[emp.department] = 0;
            }
            departments[emp.department]++;
        });
        
        const deptLabels = Object.keys(departments);
        const deptData = Object.values(departments);
        
        new Chart(deptChart, {
            type: 'pie',
            data: {
                labels: deptLabels,
                datasets: [{
                    data: deptData,
                    backgroundColor: [
                        '#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b',
                        '#6f42c1', '#5a5c69', '#858796', '#2e59d9', '#17a673'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    },
                    title: {
                        display: true,
                        text: 'Employee Department Distribution'
                    }
                }
            }
        });
    }
    
    // Feedback Sentiment Chart
    const sentimentChart = document.getElementById('sentiment-chart');
    if (sentimentChart) {
        // Destroy existing chart instance on this canvas if present
        const existingSentiment = Chart.getChart(sentimentChart);
        if (existingSentiment) existingSentiment.destroy();
        const sentiments = { positive: 0, neutral: 0, negative: 0 };
        
        feedbackData.forEach(item => {
            sentiments[item.sentiment]++;
        });
        
        new Chart(sentimentChart, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Neutral', 'Negative'],
                datasets: [{
                    data: [sentiments.positive, sentiments.neutral, sentiments.negative],
                    backgroundColor: ['#1cc88a', '#f6c23e', '#e74a3b']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    },
                    title: {
                        display: true,
                        text: 'Feedback Sentiment Analysis'
                    }
                }
            }
        });
    }
    
    // Performance Ratings Chart
    const ratingsChart = document.getElementById('ratings-chart');
    if (ratingsChart) {
        // Destroy existing chart instance on this canvas if present
        const existingRatings = Chart.getChart(ratingsChart);
        if (existingRatings) existingRatings.destroy();
        const employees = getEmployees();
        const departments = [...new Set(employees.map(emp => emp.department))];
        const departmentRatings = {};
        
        departments.forEach(dept => {
            const deptEmployees = employees.filter(emp => emp.department === dept);
            let totalRating = 0;
            let ratedEmployees = 0;
            
            deptEmployees.forEach(emp => {
                const employeeFeedback = feedbackData.filter(fb => fb.name === emp.name);
                if (employeeFeedback.length > 0) {
                    totalRating += employeeFeedback.reduce((sum, fb) => sum + fb.rating, 0) / employeeFeedback.length;
                    ratedEmployees++;
                }
            });
            
            departmentRatings[dept] = ratedEmployees > 0 ? (totalRating / ratedEmployees).toFixed(1) : 0;
        });
        
        new Chart(ratingsChart, {
            type: 'bar',
            data: {
                labels: departments,
                datasets: [{
                    label: 'Average Rating',
                    data: departments.map(dept => departmentRatings[dept]),
                    backgroundColor: '#4e73df'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5,
                        title: {
                            display: true,
                            text: 'Average Rating (0-5)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Department'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Performance Ratings by Department'
                    }
                }
            }
        });
    }
    
    // Feedback Trends Chart
    const trendsChart = document.getElementById('feedback-trends');
    if (trendsChart) {
        // Destroy existing chart instance on this canvas if present
        const existingTrends = Chart.getChart(trendsChart);
        if (existingTrends) existingTrends.destroy();
        // Group feedback by month
        const monthlyData = {};
        feedbackData.forEach(item => {
            const date = new Date(item.date);
            const monthYear = `${date.getMonth() + 1}/${date.getFullYear()}`;
            
            if (!monthlyData[monthYear]) {
                monthlyData[monthYear] = {
                    count: 0,
                    totalRating: 0,
                    workEnvironment: 0,
                    genderEquality: 0,
                    communication: 0,
                    management: 0,
                    growth: 0
                };
            }
            
            monthlyData[monthYear].count++;
            monthlyData[monthYear].totalRating += item.rating;
            monthlyData[monthYear].workEnvironment += item.questions.workEnvironment;
            monthlyData[monthYear].genderEquality += item.questions.genderEquality;
            monthlyData[monthYear].communication += item.questions.communication;
            monthlyData[monthYear].management += item.questions.management;
            monthlyData[monthYear].growth += item.questions.growth;
        });
        
        // Calculate averages
        const months = Object.keys(monthlyData).sort((a, b) => {
            const [aMonth, aYear] = a.split('/').map(Number);
            const [bMonth, bYear] = b.split('/').map(Number);
            return aYear === bYear ? aMonth - bMonth : aYear - bYear;
        });
        
        const avgRatings = months.map(month => {
            return monthlyData[month].count > 0 ? 
                (monthlyData[month].totalRating / monthlyData[month].count).toFixed(1) : 0;
        });
        
        new Chart(trendsChart, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Average Rating',
                    data: avgRatings,
                    borderColor: '#4e73df',
                    tension: 0.1,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5,
                        title: {
                            display: true,
                            text: 'Average Rating (0-5)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Month/Year'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Feedback Rating Trends'
                    }
                }
            }
        });
    }
}

function initRecentHistory() {
    // Recent Feedback Section
    const recentFeedbackContainer = document.getElementById('recent-feedback');
    if (recentFeedbackContainer) {
        if (feedbackData.length === 0) {
            recentFeedbackContainer.innerHTML = '<div class="empty-state">No feedback entries available</div>';
        } else {
            const recentFeedback = [...feedbackData]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 5);
                
            recentFeedbackContainer.innerHTML = '';
            
            recentFeedback.forEach(item => {
                const feedbackCard = document.createElement('div');
                feedbackCard.className = 'history-card';
                
                const sentimentClass = item.sentiment === 'positive' ? 'positive' : 
                                      item.sentiment === 'negative' ? 'negative' : 'neutral';
                                      
                const statusClass = item.status === 'Resolved' ? 'resolved' : 'pending';
                
                feedbackCard.innerHTML = `
                    <div class="history-card-header">
                        <span class="history-date">${formatDate(item.date)}</span>
                        <span class="history-rating">${item.rating} <i class="fas fa-star"></i></span>
                    </div>
                    <div class="history-card-body">
                        <h4>${item.name} - ${item.department}</h4>
                        <p>${item.comments.length > 100 ? item.comments.substring(0, 100) + '...' : item.comments || 'No comments provided.'}</p>
                    </div>
                    <div class="history-card-footer">
                        <span class="sentiment-badge ${sentimentClass}">${item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}</span>
                        <span class="status-badge ${statusClass}">${item.status || 'Pending'}</span>
                    </div>
                `;
                
                recentFeedbackContainer.appendChild(feedbackCard);
            });
        }
    }
    
    // Recent Employee Updates Section
    const recentEmployeesContainer = document.getElementById('recent-employees');
    if (recentEmployeesContainer) {
        const employees = getEmployees();
        
        if (employees.length === 0) {
            recentEmployeesContainer.innerHTML = '<div class="empty-state">No employee records available</div>';
        } else {
            const recentEmployees = [...employees]
                .sort((a, b) => new Date(b.updatedAt || '2000-01-01') - new Date(a.updatedAt || '2000-01-01'))
                .slice(0, 5);
                
            recentEmployeesContainer.innerHTML = '';
            
            recentEmployees.forEach(emp => {
                // Calculate performance rating from feedback
                const employeeFeedback = feedbackData.filter(fb => fb.name === emp.name);
                let performanceRating = 0;
                if (employeeFeedback.length > 0) {
                    performanceRating = (employeeFeedback.reduce((sum, fb) => sum + fb.rating, 0) / employeeFeedback.length).toFixed(1);
                }
                
                const employeeCard = document.createElement('div');
                employeeCard.className = 'history-card';
                
                const statusClass = emp.status === 'Active' ? 'active' : 'inactive';
                
                employeeCard.innerHTML = `
                    <div class="history-card-header">
                        <span class="employee-id">#${emp.id}</span>
                        <span class="employee-rating">${performanceRating > 0 ? performanceRating + ' <i class="fas fa-star"></i>' : 'No rating'}</span>
                    </div>
                    <div class="history-card-body">
                        <h4>${emp.name}</h4>
                        <p>${emp.role} - ${emp.department}</p>
                    </div>
                    <div class="history-card-footer">
                        <span class="status-badge ${statusClass}">${emp.status}</span>
                        <span class="employee-email">${emp.email}</span>
                    </div>
                `;
                
                recentEmployeesContainer.appendChild(employeeCard);
            });
        }
    }
}
