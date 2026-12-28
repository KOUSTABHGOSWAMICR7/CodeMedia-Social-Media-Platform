// Posts, comments, likes and deletes, all without reloading the page.
// The listeners sit on the whole list, so they also work for posts added later.
const postList = document.getElementById('posts');
const newPostForm = document.getElementById('new-post-form');

async function send(url, method, body) {
    const response = await fetch(url, {
        method,
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        body
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message);
    }
    return data;
}

// Runs an action with its button switched off, and shows any error as a toast.
async function run(button, action) {
    button.disabled = true;
    try {
        await action();
    } catch (err) {
        showToast(err.message || 'Something went wrong. Please try again.', true);
    } finally {
        button.disabled = false;
    }
}

function updateCounts() {
    document.getElementById('no-posts').hidden = postList.children.length > 0;
    postList.querySelectorAll('.post').forEach(function(post) {
        const total = post.querySelectorAll('.comment').length;
        post.querySelector('.comment-count').textContent = `${total} ${total === 1 ? 'comment' : 'comments'}`;
    });
}

if (newPostForm) {
    const imageInput = newPostForm.elements.image;
    const preview = document.getElementById('image-preview');
    const previewImage = preview.querySelector('img');

    // Shows the chosen picture before it is posted.
    function updatePreview() {
        const [file] = imageInput.files;
        URL.revokeObjectURL(previewImage.src);
        preview.hidden = !file;
        if (file) {
            previewImage.src = URL.createObjectURL(file);
        }
    }

    imageInput.addEventListener('change', updatePreview);
    preview.querySelector('button').addEventListener('click', function() {
        imageInput.value = '';
        updatePreview();
    });

    newPostForm.addEventListener('submit', function(event) {
        event.preventDefault();
        run(document.getElementById('publish'), async function() {
            const data = await send(newPostForm.action, 'POST', new FormData(newPostForm));
            postList.insertAdjacentHTML('afterbegin', data.html);
            newPostForm.reset();
            updatePreview();
            updateCounts();
            showToast(data.message);
        });
    });
}

postList.addEventListener('submit', function(event) {
    const form = event.target;
    event.preventDefault();
    run(form.querySelector('button'), async function() {
        const data = await send(form.action, 'POST', new URLSearchParams(new FormData(form)));
        form.closest('.post').querySelector('.comments').insertAdjacentHTML('beforeend', data.html);
        form.reset();
        updateCounts();
    });
});

postList.addEventListener('click', function(event) {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.like) {
        run(button, async function() {
            const query = new URLSearchParams({ type: button.dataset.like, id: button.dataset.id });
            const data = await send(`/likes/toggle?${query}`, 'POST');
            button.setAttribute('aria-pressed', data.liked);
            button.querySelector('.like-count').textContent = data.likes;
        });
    } else if (button.dataset.delete) {
        run(button, async function() {
            const data = await send(button.dataset.delete, 'DELETE');
            button.closest('li').remove();
            updateCounts();
            showToast(data.message);
        });
    }
});

updateCounts();
