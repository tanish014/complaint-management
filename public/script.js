// Show message to user
function showMessage(text, isSuccess) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = 'message ' + (isSuccess ? 'success' : 'error');
    messageDiv.style.display = 'block';

    // Hide after 3 seconds
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}

// Handle complaint form submission (index.html)
const complaintForm = document.getElementById('complaintForm');
if (complaintForm) {
    complaintForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const description = document.getElementById('description').value;

        try {
            const response = await fetch('/complaints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, description })
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Complaint submitted! ID: ' + data.id, true);
                complaintForm.reset();
            } else {
                showMessage(data.error, false);
            }
        } catch (error) {
            showMessage('Error submitting complaint', false);
        }
    });
}

// Load all complaints (admin.html)
async function loadComplaints() {
    const tableBody = document.getElementById('complaintsTable');
    if (!tableBody) return;

    try {
        const response = await fetch('/complaints');
        const complaints = await response.json();

        tableBody.innerHTML = '';

        if (complaints.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6">No complaints found</td></tr>';
            return;
        }

        complaints.forEach(complaint => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${complaint.id}</td>
                <td>${complaint.name}</td>
                <td>${complaint.email}</td>
                <td>${complaint.description}</td>
                <td>
                    <select id="status-${complaint.id}" class="${complaint.status}">
                        <option value="pending" ${complaint.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="resolved" ${complaint.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                        <option value="rejected" ${complaint.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </td>
                <td>
                    <button class="update-btn" onclick="updateStatus(${complaint.id})">Update</button>
                    <button class="delete-btn" onclick="deleteComplaint(${complaint.id})">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        showMessage('Error loading complaints', false);
    }
}

// Update complaint status
async function updateStatus(id) {
    const status = document.getElementById('status-' + id).value;

    try {
        const response = await fetch('/complaints/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            showMessage('Status updated!', true);
            loadComplaints();
        } else {
            const data = await response.json();
            showMessage(data.error, false);
        }
    } catch (error) {
        showMessage('Error updating status', false);
    }
}

// Delete complaint
async function deleteComplaint(id) {
    if (!confirm('Are you sure you want to delete this complaint?')) return;

    try {
        const response = await fetch('/complaints/' + id, {
            method: 'DELETE'
        });

        if (response.ok) {
            showMessage('Complaint deleted!', true);
            loadComplaints();
        } else {
            const data = await response.json();
            showMessage(data.error, false);
        }
    } catch (error) {
        showMessage('Error deleting complaint', false);
    }
}

// Load complaints when admin page loads
if (document.getElementById('complaintsTable')) {
    loadComplaints();
}
