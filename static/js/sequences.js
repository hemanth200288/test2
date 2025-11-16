// Enhanced sequences.js with pagination functionality

// Global variables
let currentSequences = [];
let currentPage = 1;
let pageSize = 10; // Default page size (will be overridden by URL parameter)
let totalPages = 1;
let totalCount = 0;
let isLoading = false;
let searchTimeout = null;

// Get URL parameters
const urlParams = new URLSearchParams(window.location.search);

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sequences page loaded');
    
    // Initialize from URL parameters
    currentPage = parseInt(urlParams.get('page')) || 1;
    pageSize = parseInt(urlParams.get('page_size')) || 10;
    
    // Set the selected page size in the dropdown
    const pageSizeSelect = document.querySelector('.per-page-selector select');
    if (pageSizeSelect) {
        pageSizeSelect.value = pageSize;
    }
    
    loadSequences();
});

// Loading functions
function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function showTableLoading() {
    document.getElementById('sequencesLoading').style.display = 'flex';
    document.getElementById('sequencesTableBody').style.display = 'none';
    document.getElementById('paginationContainer').style.display = 'none';
    document.getElementById('sequencesTable').style.display = 'none';
}

function hideTableLoading() {
    document.getElementById('sequencesLoading').style.display = 'none';
    document.getElementById('sequencesTableBody').style.display = '';
    document.getElementById('sequencesTable').style.display = 'table';
    document.getElementById('paginationContainer').style.display = 'flex';
}

// Load sequences with pagination
async function loadSequences(updateUrl = true) {
    if (isLoading) return;
    
    isLoading = true;
    showTableLoading();
    
    try {
        console.log(`Loading sequences - Page: ${currentPage}, Size: ${pageSize}`);
        console.log('Current filter status:', document.getElementById('statusFilter').value);
        console.log('Current search term:', document.getElementById('searchInput').value.trim());
        
        const params = new URLSearchParams();
        const status = document.getElementById('statusFilter').value;
        const searchTerm = document.getElementById('searchInput').value.trim();
        
        params.append('page', currentPage);
        params.append('page_size', pageSize);
        if (status) params.append('status', status);
        if (searchTerm) params.append('search_term', searchTerm);
        
        // Update URL without page reload
        if (updateUrl) {
            const newUrl = `${window.location.pathname}?${params.toString()}`;
            window.history.pushState({ path: newUrl }, '', newUrl);
        }
        
        const apiUrl = `/api/sequences?${params}`;
        console.log('Making API call to:', apiUrl);
        
        const response = await fetch(apiUrl);
        console.log('API response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('API response data:', data);
        
        if (data && data.sequences && Array.isArray(data.sequences)) {
            currentSequences = data.sequences;
            totalCount = data.pagination.total_count;
            totalPages = data.pagination.total_pages;
            currentPage = data.pagination.current_page;
            
            // Ensure page size is within valid range
            const pageSizeSelect = document.querySelector('.per-page-selector select');
            if (pageSizeSelect) {
                pageSize = parseInt(pageSizeSelect.value) || 10;
            }
            
            console.log(`Sequences loaded: ${currentSequences.length} items, Total: ${totalCount}, Pages: ${totalPages}`);
            renderTable();
            updatePagination();
        } else {
            console.error('Invalid response format:', data);
            throw new Error('Invalid response format');
        }
        
    } catch (error) {
        console.error('Error loading sequences:', error);
        showNotification(`Failed to load sequences: ${error.message}`, 'error');
        showNoData();
    } finally {
        isLoading = false;
        hideTableLoading();
    }
}

// Show/hide no data message
function showNoData() {
    document.getElementById('noDataMessage').style.display = 'block';
    document.getElementById('sequencesTableBody').style.display = 'none';
    document.getElementById('paginationContainer').style.display = 'none';
    document.getElementById('sequencesTable').style.display = 'none';
}

function hideNoData() {
    document.getElementById('noDataMessage').style.display = 'none';
    document.getElementById('sequencesTableBody').style.display = '';
    document.getElementById('sequencesTable').style.display = 'table';
    document.getElementById('paginationContainer').style.display = 'flex';
}

// Render table
function renderTable() {
    console.log('Rendering table with sequences:', currentSequences.length, 'items');
    const tbody = document.getElementById('sequencesTableBody');
    const table = document.getElementById('sequencesTable');
    
    if (!currentSequences || currentSequences.length === 0) {
        console.log('No sequences to display, showing no data message');
        showNoData();
        return;
    }
    
    console.log('Hiding no data message and showing table');
    hideNoData();
    
    tbody.innerHTML = '';
    currentSequences.forEach((sequence, index) => {
        console.log(`Creating row ${index + 1} for sequence:`, sequence.SequenceID);
        const row = createTableRow(sequence);
        tbody.appendChild(row);
    });
    
    console.log('Table rendering complete');
}

// Create table row (keep your existing implementation)
function createTableRow(sequence) {
    const row = document.createElement('tr');
    
    const statusBadge = getStatusBadge(sequence);
    const avatar = sequence.FirstName ? sequence.FirstName[0].toUpperCase() : 
                   sequence.LastName ? sequence.LastName[0].toUpperCase() : 'U';
    const createdDate = sequence.CreatedDate ? 
        new Date(sequence.CreatedDate).toLocaleDateString() : 
        'N/A';
    const contactName = `${sequence.FirstName || ''} ${sequence.LastName || ''}`.trim() || 'Unknown';
    
    row.innerHTML = `
        <td style="width: 20%;">
            <div class="contact-cell">
                <div class="avatar-small">${avatar}</div>
                <div class="contact-info">
                    <strong>${contactName}</strong>
                </div>
            </div>
        </td>
        <td style="width: 25%; padding-left: 60px;">${sequence.EmailAddress || 'No email'}</td>
        <td style="width: 18%;">${sequence.CampaignName || 'No Campaign'}</td>
        <td style="width: 12%;">${statusBadge}</td>
        <td style="width: 15%;">${createdDate}</td>
        <td style="width: 10%;">
            <div class="action-buttons">
                <a href="/sequences/${sequence.SequenceID}" class="icon-btn" title="View Details">
                    <i class="fas fa-eye"></i>
                </a>
                <button onclick="pauseSequence(${sequence.SequenceID})" class="icon-btn btn-warning" title="Pause">
                    <i class="fas fa-pause"></i>
                </button>
                <button onclick="resumeSequence(${sequence.SequenceID})" class="icon-btn btn-success" title="Resume">
                    <i class="fas fa-play"></i>
                </button>
            </div>
        </td>
    `;
    
    return row;
}

// Get status badge (keep your existing implementation)
function getStatusBadge(sequence) {
    if (sequence.Replied) {
        return '<span class="status-badge success"><i class="fas fa-reply"></i> Replied</span>';
    } else if (sequence.OptedOut) {
        return '<span class="status-badge danger"><i class="fas fa-ban"></i> Opted Out</span>';
    } else {
        return '<span class="status-badge active"><i class="fas fa-paper-plane"></i> Active</span>';
    }
}

// Pagination functions
function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        loadSequences();
    }
}

function nextPage() {
    if (currentPage < totalPages) {
        currentPage++;
        loadSequences();
    }
}

function goToPage(page) {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
        currentPage = page;
        loadSequences();
    }
}

// Change items per page
function changePageSize(size) {
    const newSize = parseInt(size);
    if (!isNaN(newSize) && newSize > 0) {
        pageSize = newSize;
        currentPage = 1; // Reset to first page when changing page size
        loadSequences();
        // Update pagination controls
        updatePagination();
    }
}

function updatePagination() {
    const pageNumbers = document.getElementById('pageNumbers');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');
    
    if (!pageNumbers || !prevBtn || !nextBtn) return;
    
    // Update pagination info
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalCount);
    document.getElementById('paginationInfo').innerHTML = 
        `Showing ${startItem} to ${endItem} of ${totalCount} sequences`;
    
    // Update page numbers
    let pagesHtml = '';
    const maxPagesToShow = 5;
    let startPage, endPage;
    
    if (totalPages <= maxPagesToShow) {
        // Show all pages
        startPage = 1;
        endPage = totalPages;
    } else {
        // Calculate start and end pages
        const halfMax = Math.floor(maxPagesToShow / 2);
        
        if (currentPage <= halfMax + 1) {
            startPage = 1;
            endPage = maxPagesToShow;
        } else if (currentPage >= totalPages - halfMax) {
            startPage = totalPages - maxPagesToShow + 1;
            endPage = totalPages;
        } else {
            startPage = currentPage - halfMax;
            endPage = currentPage + halfMax;
        }
    }
    
    // Add page numbers
    for (let i = startPage; i <= endPage; i++) {
        if (i === currentPage) {
            pagesHtml += `<span class="current-page">${i}</span>`;
        } else {
            pagesHtml += `<a href="#" onclick="goToPage(${i}); return false;" class="pagination-btn glass-effect">${i}</a>`;
        }
    }
    
    // Add ellipsis if needed
    if (startPage > 1) {
        pagesHtml = `<a href="#" onclick="goToPage(1); return false;" class="pagination-btn glass-effect">1</a>` + 
                   (startPage > 2 ? '<span class="ellipsis">...</span>' : '') + pagesHtml;
    }
    
    if (endPage < totalPages) {
        pagesHtml += (endPage < totalPages - 1 ? '<span class="ellipsis">...</span>' : '') + 
                    `<a href="#" onclick="goToPage(${totalPages}); return false;" class="pagination-btn glass-effect">${totalPages}</a>`;
    }
    
    pageNumbers.innerHTML = pagesHtml;
    
    // Update button states
    document.getElementById('firstPageBtn').classList.toggle('disabled', currentPage === 1);
    document.getElementById('prevPageBtn').classList.toggle('disabled', currentPage === 1);
    document.getElementById('nextPageBtn').classList.toggle('disabled', currentPage === totalPages || totalPages === 0);
    document.getElementById('lastPageBtn').classList.toggle('disabled', currentPage === totalPages || totalPages === 0);
    
    // Update the page size selector
    const pageSizeSelect = document.querySelector('.per-page-selector select');
    if (pageSizeSelect) {
        pageSizeSelect.value = pageSize;
    }
    
    // Show/hide pagination based on results
    const paginationContainer = document.getElementById('paginationContainer');
    if (paginationContainer) {
        paginationContainer.style.display = totalCount > 0 ? 'flex' : 'none';
    }
}

// Search with debounce
function handleSearchKeyup(event) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        currentPage = 1; // Reset to first page when searching
        loadSequences();
    }, 500);
}

// Refresh sequences
async function refreshSequences() {
    const btn = document.querySelector('.btn-primary');
    const originalHtml = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Refreshing...';
    btn.disabled = true;
    
    await loadSequences();
    
    btn.innerHTML = originalHtml;
    btn.disabled = false;
}

// Keep your existing sequence operations and notification functions
async function pauseSequence(sequenceId) {
    if (!confirm('Pause this sequence?')) return;
    
    try {
        const response = await fetch(`/api/sequences/${sequenceId}/pause`, {method: 'POST'});
        if (response.ok) {
            showNotification('Sequence paused', 'success');
            loadSequences();
        } else {
            throw new Error('Failed to pause');
        }
    } catch (error) {
        showNotification('Error pausing sequence', 'error');
    }
}

async function resumeSequence(sequenceId) {
    try {
        const response = await fetch(`/api/sequences/${sequenceId}/resume`, {method: 'POST'});
        if (response.ok) {
            showNotification('Sequence resumed', 'success');
            loadSequences();
        } else {
            throw new Error('Failed to resume');
        }
    } catch (error) {
        showNotification('Error resuming sequence', 'error');
    }
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}