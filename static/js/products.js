// Change items per page
function changePerPage(value) {
    const url = new URL(window.location);
    url.searchParams.set('per_page', value);
    url.searchParams.set('page', '1'); // Reset to first page
    window.location.href = url.toString();
}

// Update the success handlers to maintain pagination
async function submitProductForm(event) {
    event.preventDefault();
    console.log('💾 Submitting product form...');
    
    const formData = new FormData(event.target);
    const productId = document.getElementById('productId').value;
    
    // Get current pagination parameters
    const urlParams = new URLSearchParams(window.location.search);
    const currentPage = urlParams.get('page') || '1';
    const perPage = urlParams.get('per_page') || '10';
    
    try {
        let response;
        
        if (productId) {
            // UPDATE existing product
            response = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                body: formData
            });
        } else {
            // CREATE new product
            response = await fetch('/api/products', {
                method: 'POST',
                body: formData
            });
        }
        
        if (response.ok) {
            showNotification(productId ? 'Product updated successfully!' : 'Product created successfully!', 'success');
            closeModal('productModal');
            // Redirect to appropriate page maintaining pagination
            setTimeout(() => {
                window.location.href = `/products?page=${currentPage}&per_page=${perPage}`;
            }, 1500);
        } else {
            const errorData = await response.json();
            showNotification('Error: ' + (errorData.error || errorData.detail || 'Failed to save product'), 'error');
        }
    } catch (error) {
        console.error('Submit error:', error);
        showNotification('Network error occurred: ' + error.message, 'error');
    }
}

// Update delete function to maintain pagination
async function deleteProduct(productId) {
    console.log('🗑️ Delete product:', productId);
    
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        return;
    }
    
    // Get current pagination parameters
    const urlParams = new URLSearchParams(window.location.search);
    const currentPage = urlParams.get('page') || '1';
    const perPage = urlParams.get('per_page') || '10';
    
    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Product deleted successfully!', 'success');
            setTimeout(() => {
                window.location.href = `/products?page=${currentPage}&per_page=${perPage}`;
            }, 1500);
        } else {
            const errorData = await response.json();
            showNotification('Failed to delete product: ' + (errorData.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Delete error:', error);
        showNotification('Error deleting product: ' + error.message, 'error');
    }
}

// CHANGE: Add missing modal handlers and notification helpers for Products page
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
    }
}

// CHANGE: Add missing editProduct to prefill modal and enable editing
function editProduct(productId, name, description) {
    const titleEl = document.getElementById('productModalTitle');
    const idEl = document.getElementById('productId');
    const nameEl = document.getElementById('productName');
    const descEl = document.getElementById('productDescription');
    if (titleEl) titleEl.textContent = 'Edit Product';
    if (idEl) idEl.value = String(productId);
    if (nameEl) nameEl.value = name || '';
    if (descEl) descEl.value = description || '';
    openModal('productModal');
}

// CHANGE: Provide showNotification locally so buttons work on Products page
function showNotification(message, type, jsonData = null) {
    const existing = document.querySelectorAll('.notification');
    existing.forEach(n => n.remove());
    const n = document.createElement('div');
    n.className = `notification notification-${type}`;
    if (jsonData && typeof jsonData === 'object') {
        const jsonString = JSON.stringify(jsonData, null, 2);
        n.innerHTML = `<div style="margin-bottom:8px;font-weight:600;">${message}</div><pre>${jsonString}</pre>`;
    } else {
        n.textContent = message;
    }
    document.body.appendChild(n);
    setTimeout(() => {
        if (n.parentNode) {
            n.classList.add('hide');
            setTimeout(() => n.remove(), 300);
        }
    }, jsonData ? 10000 : 5000);
}

// CHANGE: Close modal when clicking outside
window.addEventListener('click', (event) => {
    if (event.target.classList && event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
});