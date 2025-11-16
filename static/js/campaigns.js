// Campaigns management - same pattern as contacts
console.log('🚀 Campaigns.js loaded successfully!');

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
}

// Submit campaign form
async function submitCampaignForm(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    const campaignId = document.getElementById('campaignId').value;
    
    // Get current pagination and search parameters
    const urlParams = new URLSearchParams(window.location.search);
    const currentPage = urlParams.get('page') || '1';
    const pageSize = urlParams.get('page_size') || '10';
    const searchTerm = urlParams.get('search') || '';
    
    try {
        let response;
        
        if (campaignId) {
            // UPDATE existing campaign
            response = await fetch(`/api/campaigns/${campaignId}`, {
                method: 'PUT',
                body: formData
            });
        } else {
            // CREATE new campaign
            response = await fetch('/api/campaigns', {
                method: 'POST',
                body: formData
            });
        }
        
        const result = await response.json();
        
        if (response.ok) {
            const isUpdate = !!campaignId;
            showNotification(isUpdate ? 'Campaign updated successfully!' : 'Campaign created successfully!', 'success');
            closeModal('campaignModal');
            
            // Redirect to appropriate page
            setTimeout(() => {
                let redirectUrl = `/campaigns?page=${isUpdate ? currentPage : '1'}&page_size=${pageSize}`;
                if (searchTerm) {
                    redirectUrl += `&search=${encodeURIComponent(searchTerm)}`;
                }
                window.location.href = redirectUrl;
            }, 1500);
        } else {
            showNotification('Error: ' + (result.error || result.detail || 'Failed to save campaign'), 'error');
        }
    } catch (error) {
        showNotification('Failed to save campaign', 'error');
    }
}

// Edit campaign - opens modal with data from API
async function editCampaign(campaignId) {
    console.log('🔧 Edit campaign clicked for ID:', campaignId);
    
    try {
        // Get campaign data
        const response = await fetch(`/api/campaigns/${campaignId}`);
        const campaign = await response.json();
        
        console.log('📋 Campaign data loaded:', campaign);
        
        if (!response.ok) {
            showNotification('Failed to load campaign data', 'error');
            return;
        }
        
        // Populate the existing modal with campaign data
        document.getElementById('campaignId').value = campaign.CampaignID || '';
        document.getElementById('campaignName').value = campaign.CampaignName || '';
        document.getElementById('campaignDescription').value = campaign.CampaignDescription || '';
        document.getElementById('campaignModalTitle').textContent = 'Edit Campaign';
        document.getElementById('saveCampaignBtn').textContent = 'Update Campaign';
        
        // Open the modal
        openModal('campaignModal');
        
    } catch (error) {
        console.error('Error loading campaign:', error);
        showNotification('Error loading campaign for editing', 'error');
    }
}

// Delete campaign
async function deleteCampaign(campaignId) {
    console.log('🗑️ Delete campaign clicked for ID:', campaignId);
    
    if (!confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Get current pagination and search parameters
        const urlParams = new URLSearchParams(window.location.search);
        const currentPage = urlParams.get('page') || '1';
        const pageSize = urlParams.get('page_size') || '10';
        const searchTerm = urlParams.get('search') || '';
        
        const response = await fetch(`/api/campaigns/${campaignId}`, {
            method: 'DELETE'
        });
        
        console.log('🔍 Delete response status:', response.status);
        
        if (response.ok) {
            showNotification('Campaign deleted successfully!', 'success');
            // Redirect to the same page with current pagination
            setTimeout(() => {
                let redirectUrl = `/campaigns?page=${currentPage}&page_size=${pageSize}`;
                if (searchTerm) {
                    redirectUrl += `&search=${encodeURIComponent(searchTerm)}`;
                }
                window.location.href = redirectUrl;
            }, 1500);
        } else {
            const errorData = await response.json();
            showNotification('Failed to delete campaign: ' + (errorData.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Delete request error:', error);
        showNotification('Error deleting campaign: ' + error.message, 'error');
    }
}

// Notification helper
function showNotification(message, type) {
    console.log(`📢 Notification (${type}):`, message);
    
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        border-radius: 10px;
        z-index: 2000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: slideInRight 0.3s ease;
        max-width: 400px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Change page size function
function changePageSize(newSize) {
    const url = new URL(window.location);
    url.searchParams.set('page_size', newSize);
    url.searchParams.set('page', '1'); // Reset to first page when changing size
    window.location.href = url.toString();
}

// Handle search input
function handleSearch(event) {
    if (event.key === 'Enter') {
        const searchTerm = document.getElementById('searchInput').value.trim();
        const url = new URL(window.location);
        
        if (searchTerm) {
            url.searchParams.set('search', searchTerm);
        } else {
            url.searchParams.delete('search');
        }
        url.searchParams.set('page', '1'); // Reset to first page when searching
        
        window.location.href = url.toString();
    }
}

// Reset modal when opening for new campaign
function resetCampaignModal() {
    const form = document.getElementById('campaignForm');
    if (form) {
        form.reset();
        document.getElementById('campaignId').value = '';
        document.getElementById('campaignModalTitle').textContent = 'Add New Campaign';
        document.getElementById('saveCampaignBtn').textContent = 'Save Campaign';
    }
}

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Add campaign button
    const addButton = document.querySelector('[onclick*="openModal(\'campaignModal\')"]');
    if (addButton) {
        addButton.addEventListener('click', resetCampaignModal);
    }

    // Search input
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', handleSearch);
    }

    // Handle delete campaign buttons
    document.querySelectorAll('.delete-campaign').forEach(button => {
        button.addEventListener('click', function() {
            const campaignId = this.getAttribute('data-campaign-id') || this.closest('tr').getAttribute('data-campaign-id');
            if (campaignId) {
                deleteCampaign(campaignId);
            }
        });
    });

    // Handle edit campaign buttons
    document.querySelectorAll('.edit-campaign').forEach(button => {
        button.addEventListener('click', function() {
            const campaignId = this.getAttribute('data-campaign-id') || this.closest('tr').getAttribute('data-campaign-id');
            if (campaignId) {
                editCampaign(campaignId);
            }
        });
    });
});

console.log('✅ All functions loaded successfully!');
