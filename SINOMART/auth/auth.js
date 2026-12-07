document.querySelectorAll('.password-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
});

document.querySelectorAll('[data-provider]').forEach((button) => {
  button.addEventListener('click', () => {
    const status = document.getElementById('provider-status');
    if (status) {
      status.hidden = false;
      status.textContent = `${button.dataset.provider} sign-in is not configured. Use email and password.`;
    }
  });
});
