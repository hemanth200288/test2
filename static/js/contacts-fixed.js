// Enhanced contacts.js with pagination, search, and loading animations

// Global variables
let isLoading = false;
let searchTimeout = null;
let pageSize = 20;
let currentPage = 1;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize page from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    currentPage = parseInt(urlParams.get('page') || '1');
    pageSize = parseInt(urlParams.get('page_size') || '10');
    
    // Set initial values for filters
    const searchInput = document.getElementById('searchInput');
    const campaignFilter = document.getElementById('campaignFilter');
    const productFilter = document.getElementById('productFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    if (urlParams.has('search')) searchInput.value = urlParams.get('search');
    if (urlParams.has('campaign_id')) campaignFilter.value = urlParams.get('campaign_id');
    if (urlParams.has('product_id')) productFilter.value = urlParams.get('product_id');
    if (urlParams.has('status')) statusFilter.value = urlParams.get('status');
    
    // Attach event listeners
    attachEventListeners();
    
    // Hide the loading overlay when the page is fully loaded
    setTimeout(() => {
        hideLoading();
    }, 100);
});

// Attach event listeners to dynamic elements
function attachEventListeners() {
    // Add event listeners for pagination buttons
    const prevBtn = document.querySelector('.pagination-btn[title="Previous Page"]');
    const nextBtn = document.querySelector('.pagination-btn[title="Next Page"]');
    
    if (prevBtn) {
        prevBtn.onclick = (e) => {
            e.preventDefault();
            goToPreviousPage();
        };
    }
    
    if (nextBtn) {
        nextBtn.onclick = (e) => {
            e.preventDefault();
            goToNextPage();
        };
    }
    
    // Update page size selector
    const pageSizeSelect = document.querySelector('.per-page-selector select');
    if (pageSizeSelect) {
        pageSizeSelect.value = pageSize;
        pageSizeSelect.onchange = (e) => changePageSize(e.target.value);
    }
}

// Loading functions
function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
}

function showTableLoading() {
    const loading = document.getElementById('tableLoading');
    if (loading) loading.style.display = 'flex';
}

function hideTableLoading() {
    const loading = document.getElementById('tableLoading');
    if (loading) loading.style.display = 'none';
}

// Load contacts with pagination
async function loadContacts(resetPagination = true) {
    if (isLoading) return;

    isLoading = true;
    showTableLoading();

    try {
        const url = new URL(window.location);
        
        // Update URL with current pagination and filters
        if (resetPagination) {
            url.searchParams.set('page', '1');
            currentPage = 1;
        } else {
            url.searchParams.set('page', String(currentPage));
        }
        
        // Update filters
        const campaignId = document.getElementById('campaignFilter').value;
        const productId = document.getElementById('productFilter').value;
        const status = document.getElementById('statusFilter').value;
        const searchTerm = document.getElementById('searchInput').value.trim();
        
        if (campaignId) url.searchParams.set('campaign_id', campaignId);
        else url.searchParams.delete('campaign_id');
        
        if (productId) url.searchParams.set('product_id', productId);
        else url.searchParams.delete('product_id');
        
        if (status) url.searchParams.set('status', status);
        else url.searchParams.delete('status');
        
        if (searchTerm) url.searchParams.set('search', searchTerm);
        else url.searchParams.delete('search');
        
        // Only update the URL if it's different from the current one
        if (url.toString() !== window.location.toString()) {
            window.history.pushState({}, '', url);
            window.location.href = url.toString();
        }
        
    } catch (error) {
        console.error('Error loading contacts:', error);
        if (window.location.search) {
            showNotification('Failed to load contacts', 'error');
        }
    } finally {
        isLoading = false;
        hideTableLoading();
        hideLoading();
    }
}

// Go to next page
function goToNextPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const currentPage = parseInt(urlParams.get('page') || '1');
    urlParams.set('page', currentPage + 1);
    window.location.search = urlParams.toString();
}

// Go to previous page
function goToPreviousPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const currentPage = parseInt(urlParams.get('page') || '1');
    if (currentPage > 1) {
        urlParams.set('page', currentPage - 1);
        window.location.search = urlParams.toString();
    }
}

// Change page size
function changePageSize(size) {
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('page_size', size);
    urlParams.set('page', '1'); // Reset to first page
    window.location.search = urlParams.toString();
}

// Search functionality with debounce
function handleSearchKeyup(event) {
    if (event.key === 'Enter' || event.keyCode === 13) {
        loadContacts(true);
        return;
    }
    
    if (searchTimeout) {
        clearTimeout(searchTimeout);
    }
    
    searchTimeout = setTimeout(() => {
        loadContacts(true);
    }, 500);
}

// Refresh contacts
async function refreshContacts() {
    const refreshBtn = document.getElementById('refreshBtn');
    if (!refreshBtn) return;

    const originalHTML = refreshBtn.innerHTML;

    refreshBtn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Refreshing...';
    refreshBtn.disabled = true;

    try {
        await loadContacts();
        showNotification('Contacts refreshed successfully', 'success');
    } catch (error) {
        showNotification('Failed to refresh contacts', 'error');
    } finally {
        refreshBtn.innerHTML = originalHTML;
        refreshBtn.disabled = false;
    }
}

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        console.log('✅ Modal opened:', modalId);
    } else {
        console.error('❌ Modal not found:', modalId);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        // Reset form if it's the upload modal
        if (modalId === 'uploadCsvModal') {
            const form = document.getElementById('uploadCsvForm');
            if (form) {
                form.reset();
                const fileInfo = document.getElementById('fileInfo');
                if (fileInfo) fileInfo.style.display = 'none';
                const uploadBtn = document.getElementById('uploadBtn');
                if (uploadBtn) uploadBtn.disabled = true;
            }
        }
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
}

// Submit contact form
async function submitContactForm(event) {
    event.preventDefault();

    const formData = new FormData(event.target);

    try {
        const response = await fetch('/api/contacts', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok) {
            showNotification('Contact added successfully!', 'success');
            closeModal('addContactModal');
            setTimeout(() => location.reload(), 1500);
        } else {
            showNotification('Error: ' + result.error, 'error');
        }
    } catch (error) {
        showNotification('Failed to add contact', 'error');
    }
}

// Handle CSV file select
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) {
        // Validate file type
        if (!file.name.toLowerCase().endsWith('.csv')) {
            showNotification('Please select a CSV file', 'error');
            return;
        }

        const fileInfo = document.getElementById('fileInfo');
        if (fileInfo) {
            fileInfo.innerHTML = `
                <i class="fas fa-file-csv"></i> ${file.name} (${(file.size / 1024).toFixed(2)} KB)
            `;
            fileInfo.style.display = 'block';
        }
        
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) uploadBtn.disabled = false;
    }
}

// Setup drag and drop for upload area
document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('csvFile');

    if (uploadArea && fileInput) {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        // Highlight drop area when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.classList.add('drag-over');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.classList.remove('drag-over');
            }, false);
        });

        // Handle dropped files
        uploadArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;

            if (files.length > 0) {
                const file = files[0];
                if (file.name.toLowerCase().endsWith('.csv')) {
                    fileInput.files = files;
                    handleFileSelect({ target: { files: [file] } });
                } else {
                    showNotification('Please drop a CSV file', 'error');
                }
            }
        }, false);
    }
});

// View contact details - navigates to detail page
function viewContact(contactId) {
    console.log('👁️ View contact clicked for ID:', contactId);
    // Use SPA navigation if available, otherwise fallback to regular navigation
    if (typeof window.navigateTo === 'function') {
        window.navigateTo(`/contacts/${contactId}`);
    } else {
        window.location.href = `/contacts/${contactId}`;
    }
}

// Edit contact - opens modal instead of redirecting
async function editContact(contactId) {
    console.log('🔧 Edit contact clicked for ID:', contactId);

    try {
        // Get contact data
        const response = await fetch(`/api/contacts/${contactId}`);
        const contact = await response.json();

        console.log('📋 Contact data loaded:', contact);

        if (!response.ok) {
            showNotification('Failed to load contact data', 'error');
            return;
        }

        // Create and show edit modal
        createEditContactModal(contact);

    } catch (error) {
        console.error('Error loading contact:', error);
        showNotification('Error loading contact for editing', 'error');
    }
}

// Create edit contact modal
function createEditContactModal(contact) {
    // Remove existing modal if any
    const existingModal = document.getElementById('editContactModal');
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.id = 'editContactModal';
    modal.className = 'modal show';

    modal.innerHTML = `
        <div class="modal-content glass-effect" style="position: fixed !important; top: 1% !important; bottom: 1% !important; left: 50% !important; transform: translateX(-50%) !important; width: 95% !important; max-width: 1200px !important; height: auto !important; max-height: none !important; min-height: auto !important; overflow-y: auto !important; margin: 0 !important; padding: 20px 30px !important;">
            <div class="modal-header" style="margin-bottom: 15px;">
                <h2>Edit Contact</h2>
                <span class="close" onclick="closeEditModal()">&times;</span>
            </div>
            <form id="editContactForm" onsubmit="submitEditContact(event, ${contact.ContactID})">
                <div class="form-grid" style="grid-template-columns: repeat(3, 1fr); gap: 15px; padding: 0;">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" name="FirstName" class="form-input" value="${contact.FirstName || ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" name="LastName" class="form-input" value="${contact.LastName || ''}">
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" name="EmailAddress" class="form-input" value="${contact.EmailAddress}" required>
                    </div>
                    <div class="form-group">
                        <label>Company Name</label>
                        <input type="text" name="CompanyName" class="form-input" value="${contact.CompanyName || ''}">
                    </div>
                    <div class="form-group">
                        <label>Job Title</label>
                        <input type="text" name="JobTitle" class="form-input" value="${contact.JobTitle || ''}">
                    </div>
                    <div class="form-group">
                        <label>LinkedIn URL</label>
                        <input type="url" name="LinkedInURL" class="form-input" value="${contact.LinkedInURL || ''}">
                    </div>
                    <div class="form-group">
                        <label>Phone Number</label>
                        <input type="tel" name="PhoneNumber" class="form-input" value="${contact.PhoneNumber || ''}">
                    </div>
                    <div class="form-group">
                        <label>Country</label>
                        <input type="text" name="Country" class="form-input" value="${contact.Country || ''}">
                    </div>
                    <div class="form-group">
                        <label>Location</label>
                        <input type="text" name="Location" class="form-input" value="${contact.Location || ''}">
                    </div>
                    <div class="form-group">
                        <label>Industry</label>
                        <input type="text" name="Industry" class="form-input" value="${contact.Industry || ''}">
                    </div>
                    <div class="form-group">
                        <label>Status</label>
                        <select name="Status" class="form-input">
                            <option value="Active" ${contact.Status === 'Active' ? 'selected' : ''}>Active</option>
                            <option value="Contacted" ${contact.Status === 'Contacted' ? 'selected' : ''}>Contacted</option>
                            <option value="Replied" ${contact.Status === 'Replied' ? 'selected' : ''}>Replied</option>
                            <option value="Converted" ${contact.Status === 'Converted' ? 'selected' : ''}>Converted</option>
                            <option value="Paused" ${contact.Status === 'Paused' ? 'selected' : ''}>Paused</option>
                            <option value="Scraped" ${contact.Status === 'Scraped' ? 'selected' : ''}>Scraped</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Product</label>
                        <select name="ProductID" class="form-input" id="editProductSelect">
                            <option value="">Select Product</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Campaign</label>
                        <select name="CampaignID" class="form-input" id="editCampaignSelect">
                            <option value="">Select Campaign</option>
                        </select>
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="button" onclick="closeEditModal()" class="btn-secondary">Cancel</button>
                    <button type="submit" class="btn-primary">Update Contact</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modal);

    // Load products and campaigns for dropdowns
    loadEditDropdowns(contact);
}

// Load products and campaigns for edit form
async function loadEditDropdowns(contact) {
    try {
        const [productsResponse, campaignsResponse] = await Promise.all([
            fetch('/api/products'),
            fetch('/api/campaigns')
        ]);

        const products = await productsResponse.json();
        const campaigns = await campaignsResponse.json();

        console.log('📦 Products loaded:', products.length);
        console.log('🚀 Campaigns loaded:', campaigns.length);

        // Populate products dropdown
        const productSelect = document.getElementById('editProductSelect');
        if (productSelect) {
            products.forEach(product => {
                const option = document.createElement('option');
                option.value = product.ProductID;
                option.textContent = product.ProductName;
                option.selected = contact.ProductID == product.ProductID;
                productSelect.appendChild(option);
            });
        }

        // Populate campaigns dropdown
        const campaignSelect = document.getElementById('editCampaignSelect');
        if (campaignSelect) {
            campaigns.forEach(campaign => {
                const option = document.createElement('option');
                option.value = campaign.CampaignID;
                option.textContent = campaign.CampaignName;
                option.selected = contact.CampaignID == campaign.CampaignID;
                campaignSelect.appendChild(option);
            });
        }

    } catch (error) {
        console.error('Failed to load dropdowns:', error);
        
    }
}

// Submit edit contact form
async function submitEditContact(event, contactId) {
    event.preventDefault();
    console.log('💾 Submitting contact update for ID:', contactId);

    const formData = new FormData(event.target);
    const contactData = {};

    for (let [key, value] of formData.entries()) {
        if (value && value.trim() !== '') {
            contactData[key] = value;
        }
    }

    console.log('📝 Contact data to update:', contactData);

    try {
        const response = await fetch(`/api/contacts/${contactId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(contactData)
        });

        if (response.ok) {
            showNotification('Contact updated successfully!', 'success');
            closeEditModal();
            setTimeout(() => location.reload(), 1500);
        } else {
            const result = await response.json();
            showNotification('Error: ' + (result.error || 'Failed to update contact'), 'error');
        }
    } catch (error) {
        console.error('Update error:', error);
        showNotification('Failed to update contact', 'error');
    }
}

// Close edit modal
function closeEditModal() {
    const modal = document.getElementById('editContactModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }
}

// Delete contact - proper error handling
async function deleteContact(contactId) {
    console.log('🗑️ Delete contact clicked for ID:', contactId);

    if (!confirm('Are you sure you want to delete this contact? This will also delete all related sequences and email logs.')) {
        return;
    }

    try {
        const response = await fetch(`/api/contacts/${contactId}`, {
            method: 'DELETE'
        });

        console.log('🔍 Delete response status:', response.status);

        if (response.ok) {
            showNotification('Contact deleted successfully', 'success');
            setTimeout(() => location.reload(), 1500);
        } else {
            const errorResult = await response.json();
            console.error('Delete error response:', errorResult);
            showNotification('Failed to delete contact: ' + (errorResult.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Delete request error:', error);
        showNotification('Error deleting contact: ' + error.message, 'error');
    }
}

// Timer state tracking
let scrapingTimer = null;
let emailTimer = null;

// Create Timer Modal
function createTimerModal(type, duration, message, onProceed) {
    const modalId = `${type}TimerModal`;

    // Remove existing modal if any
    const existingModal = document.getElementById(modalId);
    if (existingModal) {
        existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.id = modalId;
    modal.className = 'modal show';

    const minutes = Math.floor(duration / 60);
    const seconds = duration % 60;
    const timeDisplay = minutes > 0 ? `${minutes} min ${seconds} sec` : `${seconds} sec`;

    modal.innerHTML = `
        <div class="modal-content glass-effect" style="max-width: 500px;">
            <div class="modal-header">
                <h2><i class="fas fa-hourglass-half"></i> Please Wait</h2>
            </div>
            <div class="timer-modal">
                <div class="info-icon"><i class="fas fa-info-circle"></i></div>
                <p class="timer-message">${message}</p>
                <div class="countdown"><span id="${modalId}Timer">${timeDisplay}</span></div>
                <div class="timer-actions">
                    <button onclick="closeTimerModal('${modalId}')" class="btn-secondary">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                    <button onclick="forceContinue('${type}')" class="btn-primary">
                        <i class="fas fa-forward"></i> Force Continue
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Start countdown
    let remainingTime = duration;
    const timerElement = document.getElementById(`${modalId}Timer`);

    const countdown = setInterval(() => {
        remainingTime--;

        const mins = Math.floor(remainingTime / 60);
        const secs = remainingTime % 60;
        const display = mins > 0 ? `${mins} min ${secs} sec` : `${secs} sec`;

        if (timerElement) {
            timerElement.textContent = display;
        }

        if (remainingTime <= 0) {
            clearInterval(countdown);
            closeTimerModal(modalId);
            onProceed();
        }
    }, 1000);

    // Store timer reference
    if (type === 'scraping') {
        scrapingTimer = countdown;
    } else if (type === 'email') {
        emailTimer = countdown;
    }
}

// Close Timer Modal
function closeTimerModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    }

    // Clear timers
    if (modalId.includes('scraping') && scrapingTimer) {
        clearInterval(scrapingTimer);
        scrapingTimer = null;
    } else if (modalId.includes('email') && emailTimer) {
        clearInterval(emailTimer);
        emailTimer = null;
    }
}

// Force Continue - bypasses timer
function forceContinue(type) {
    console.log(`⏭️ Force continue clicked for ${type}`);

    // Clear timer
    if (type === 'scraping' && scrapingTimer) {
        clearInterval(scrapingTimer);
        scrapingTimer = null;
    } else if (type === 'email' && emailTimer) {
        clearInterval(emailTimer);
        emailTimer = null;
    }

    // Close modal
    closeTimerModal(`${type}TimerModal`);

    // Execute action
    if (type === 'scraping') {
        executeScrapingWebhook();
    } else if (type === 'email') {
        executeEmailWebhook();
    }
}

// Start Scraping - shows timer modal first
async function startScraping() {
    console.log('🔍 Start Scraping clicked');

    createTimerModal(
        'scraping',
        180, // 3 minutes in seconds
        '⚠️ This process will gather lead information for generating hyper-personalized emails. Please wait at least 3 minutes if you are retrying.',
        executeScrapingWebhook
    );
}

// Execute Scraping Webhook
async function executeScrapingWebhook() {
    const scrapingBtn = document.getElementById('scrapingBtn');
    const originalText = scrapingBtn.innerHTML;
    const proxyUrl = '/api/webhooks/start-scraping';

    // Show loading state
    scrapingBtn.disabled = true;
    scrapingBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Starting Scraping...';

    try {
        console.log('📡 Calling webhook proxy:', proxyUrl);

        const response = await fetch(proxyUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        console.log('✅ Response received:', response.status, response.statusText);

        const data = await response.json();
        console.log('📥 Scraping webhook response:', data);

        if (!response.ok || data.error) {
            throw new Error(data.error || `HTTP error! status: ${response.status}`);
        }

        let message = 'Scraping Started Successfully!';
        if (data) {
            if (data.message) {
                message = `Scraping Started: ${data.message}`;
            } else if (data.status) {
                message = `Scraping Status: ${data.status}`;
            } else if (data.success) {
                message = `Scraping: ${data.success}`;
            } else if (typeof data === 'object' && Object.keys(data).length > 0) {
                message = 'Scraping Webhook Response:';
            } else {
                message = `Scraping Started: ${String(data)}`;
            }
        }

        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
            showNotification(message, 'success', data);
        } else {
            showNotification(message, 'success');
        }

    } catch (error) {
        console.error('❌ Error calling scraping webhook:', error);
        showNotification('Failed to start scraping: ' + error.message, 'error');
    } finally {
        scrapingBtn.disabled = false;
        scrapingBtn.innerHTML = originalText;
    }
}

// Start Email Campaign - shows timer modal and validation
async function startEmailSending() {
    console.log('📧 Start Email Campaign clicked');

    // Show warning modal
    createTimerModal(
        'email',
        240, // 4 minutes in seconds
        '⚠️ Emails will be generated and sent. Please ensure you have run "Start Scraping" first. Wait at least 4 minutes if you are retrying.',
        executeEmailWebhook
    );
}

// Execute Email Webhook
async function executeEmailWebhook() {
    const emailBtn = document.getElementById('emailBtn');
    const originalText = emailBtn.innerHTML;
    const proxyUrl = '/api/webhooks/start-email-campaign';

    // Show loading state
    emailBtn.disabled = true;
    emailBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Starting Campaign...';

    try {
        console.log('📡 Calling webhook proxy:', proxyUrl);

        const response = await fetch(proxyUrl, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });

        console.log('✅ Response received:', response.status, response.statusText);

        const data = await response.json();
        console.log('📥 Email campaign webhook response:', data);

        if (!response.ok || data.error) {
            throw new Error(data.error || `HTTP error! status: ${response.status}`);
        }

        let message = 'Email Campaign Started Successfully!';
        if (data) {
            if (data.message) {
                message = `Email Campaign Started: ${data.message}`;
            } else if (data.status) {
                message = `Email Campaign Status: ${data.status}`;
            } else if (data.success) {
                message = `Email Campaign: ${data.success}`;
            } else if (typeof data === 'object' && Object.keys(data).length > 0) {
                message = 'Email Campaign Webhook Response:';
            } else {
                message = `Email Campaign Started: ${String(data)}`;
            }
        }

        if (data && typeof data === 'object' && Object.keys(data).length > 0) {
            showNotification(message, 'success', data);
        } else {
            showNotification(message, 'success');
        }

    } catch (error) {
        console.error('❌ Error calling email campaign webhook:', error);
        showNotification('Failed to start email campaign: ' + error.message, 'error');
    } finally {
        emailBtn.disabled = false;
        emailBtn.innerHTML = originalText;
    }
}

// Submit CSV upload - ENHANCED VERSION with Campaign & Product assignment
async function submitCsvUpload(event) {
    event.preventDefault();

    const formData = new FormData();

    const fileInput = document.getElementById('csvFile');
    const campaignId = document.getElementById('bulkCampaignId').value;
    const productId = document.getElementById('bulkProductId').value;

    formData.append('file', fileInput.files[0]);

    if (campaignId) {
        formData.append('campaign_id', campaignId);
        console.log('📋 Campaign ID added:', campaignId);
    }

    if (productId) {
        formData.append('product_id', productId);
        console.log('📦 Product ID added:', productId);
    }

    const uploadBtn = document.getElementById('uploadBtn');
    uploadBtn.disabled = true;
    uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';

    try {
        const response = await fetch('/api/contacts/bulk-upload', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (response.ok && result.success) {
            let message = `Successfully uploaded ${result.created_count} contact(s)!`;
            if (result.skipped_count > 0) {
                message += ` ${result.skipped_count} contact(s) skipped.`;
            }
            if (result.errors && result.errors.length > 0) {
                console.warn('Upload errors:', result.errors);
                if (result.errors.length <= 5) {
                    message += ` Errors: ${result.errors.join('; ')}`;
                } else {
                    message += ` ${result.errors.length} error(s) occurred. Check console for details.`;
                }
            }
            showNotification(message, 'success');
            closeModal('uploadCsvModal');

            document.getElementById('uploadCsvForm').reset();
            document.getElementById('fileInfo').style.display = 'none';

            setTimeout(() => location.reload(), 2000);
        } else {
            const errorMsg = result.error || result.message || 'Unknown error occurred';
            showNotification('Upload failed: ' + errorMsg, 'error');
        }

    } catch (error) {
        showNotification('Upload failed: ' + error.message, 'error');
        console.error('Upload error:', error);
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = 'Upload';
    }
}

// Notification helper - enhanced to display JSON responses
function showNotification(message, type, jsonData = null) {
    console.log(`📢 Notification (${type}):`, message);
    if (jsonData) {
        console.log('📦 JSON Data:', jsonData);
    }

    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    // If we have JSON data, display it nicely
    if (jsonData && typeof jsonData === 'object') {
        const jsonString = JSON.stringify(jsonData, null, 2);
        notification.innerHTML = `
            <div style="margin-bottom: 8px; font-weight: bold;">${message}</div>
            <pre style="margin: 0; padding: 10px; background: rgba(0,0,0,0.2); border-radius: 5px; overflow-x: auto; max-height: 300px; overflow-y: auto; font-size: 12px; white-space: pre-wrap; word-wrap: break-word;">${jsonString}</pre>
        `;
    } else {
        notification.textContent = message;
    }

    document.body.appendChild(notification);

    // Auto-remove after longer timeout for JSON responses
    const timeout = jsonData ? 10000 : 5000;
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.add('hide');
            setTimeout(() => notification.remove(), 300);
        }
    }, timeout);
}

console.log('🚀 Enhanced Contacts.js loaded successfully!');