async function retryEmail(emailLogId) {
    if (!confirm('Retry sending this failed email? Status will be changed to "Retry" and webhook will be triggered.')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/emails/${emailLogId}/retry`, {
            method: 'POST'
        });
        
        if (response.ok) {
            showNotification('Email marked for retry. n8n webhook will process it.', 'success');
            setTimeout(() => location.reload(), 2000);
        } else {
            showNotification('Failed to retry email', 'error');
        }
    } catch (error) {
        showNotification('Error retrying email', 'error');
    }
}

async function pauseSequence(sequenceId) {
    if (!confirm('Pause this sequence? All pending emails will be marked as paused.')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/sequences/${sequenceId}/pause`, {
            method: 'POST'
        });
        
        if (response.ok) {
            showNotification('Sequence paused successfully', 'success');
            setTimeout(() => location.reload(), 1500);
        } else {
            showNotification('Failed to pause sequence', 'error');
        }
    } catch (error) {
        showNotification('Error pausing sequence', 'error');
    }
}

async function resumeSequence(sequenceId) {
    try {
        const response = await fetch(`/api/sequences/${sequenceId}/resume`, {
            method: 'POST'
        });
        
        if (response.ok) {
            showNotification('Sequence resumed successfully', 'success');
            setTimeout(() => location.reload(), 1500);
        } else {
            showNotification('Failed to resume sequence', 'error');
        }
    } catch (error) {
        showNotification('Error resuming sequence', 'error');
    }
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'success' ? 'var(--green-primary)' : 'var(--red-primary)'};
        color: white;
        border-radius: 10px;
        z-index: 2000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}
