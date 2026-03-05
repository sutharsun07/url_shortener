document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('shortener-form');
    const input = document.getElementById('long-url');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const loadingState = document.getElementById('loading');
    const errorState = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    const resultArea = document.getElementById('result-area');
    const displayLongUrl = document.getElementById('display-long-url');
    const displayShortUrl = document.getElementById('display-short-url');
    const copyBtn = document.getElementById('copy-btn');
    const copyIcon = document.getElementById('copy-icon');

    // Handle Form Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        let longUrl = input.value.trim();
        if (!longUrl) return;

        // Ensure the URL has a protocol, otherwise spoo.me and the final link might fail for some users
        if (!/^https?:\/\//i.test(longUrl)) {
            longUrl = 'http://' + longUrl;
        }

        // Reset UI States
        errorState.classList.add('hidden');
        resultArea.classList.add('hidden');
        loadingState.classList.remove('hidden');
        submitBtn.disabled = true;
        btnText.textContent = 'Shortening...';

        try {
            // Using TinyURL API (Free, no auth required, text response, reliable)
            const response = await fetch(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(longUrl)}`);

            if (!response.ok) {
                throw new Error('Failed to shorten URL. Please check the format or try again.');
            }

            const shortUrl = await response.text();

            if (!shortUrl || shortUrl === "Error" || !shortUrl.startsWith('http')) {
                throw new Error('Failed to shorten URL. The service might be temporarily unavailable.');
            }

            // Show Result
            displayLongUrl.textContent = longUrl;
            displayLongUrl.title = longUrl;
            displayShortUrl.textContent = shortUrl;
            displayShortUrl.href = shortUrl;

            // Hide loading, show result
            loadingState.classList.add('hidden');
            resultArea.classList.remove('hidden');

            // Reset input field
            input.value = '';

        } catch (error) {
            console.error('Error shortening URL:', error);
            errorText.textContent = error.message;
            errorState.classList.remove('hidden');
            loadingState.classList.add('hidden');
        } finally {
            submitBtn.disabled = false;
            btnText.textContent = 'Shorten URL';
        }
    });

    // Handle Copy to Clipboard
    copyBtn.addEventListener('click', async () => {
        const shortUrl = displayShortUrl.textContent;

        try {
            await navigator.clipboard.writeText(shortUrl);

            // Change icon to checkmark temporarily
            copyIcon.setAttribute('data-feather', 'check');
            feather.replace();
            copyBtn.style.color = 'var(--success)';

            setTimeout(() => {
                copyIcon.setAttribute('data-feather', 'copy');
                feather.replace();
                copyBtn.style.color = '';
            }, 2000);

        } catch (err) {
            console.error('Failed to copy text: ', err);
            alert('Failed to copy to clipboard.');
        }
    });
});
