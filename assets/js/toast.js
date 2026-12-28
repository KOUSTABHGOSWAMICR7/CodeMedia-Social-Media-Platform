// Short messages in the corner of the page.
function showToast(message, isError) {
    const toast = document.createElement('p');
    toast.className = isError ? 'toast toast-error' : 'toast';
    toast.textContent = message;
    document.getElementById('toasts').append(toast);
    hideLater(toast);
}

function hideLater(toast) {
    setTimeout(() => toast.remove(), 4000);
}

// Messages that the server put on the page
document.querySelectorAll('.toast').forEach(hideLater);
