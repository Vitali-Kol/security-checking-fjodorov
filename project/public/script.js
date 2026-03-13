let attempts = 0;
function getToken() {
    return sessionStorage.getItem('token');
}
async function login() {
    if (attempts >= 3) {
        showError("бан и слишком много попыток");
        return;
    }
    const name = document.getElementById('name').value.trim();
    const pass = document.getElementById('password').value.trim();
    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, pass })
        });
        const data = await res.json();
        if (!res.ok) {
            attempts++;
            showError(`${data.error} (${attempts}/3)`);
            return;
        }
        attempts = 0;
        sessionStorage.setItem('token', data.token);
        render();
    } catch (e) { showError("Ошибка сервера"); }
}
async function render() {
    const token = getToken();
    if (!token) { showLoginForm(); return; }
    try {
        const res = await fetch('/api/me', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        if (!res.ok) throw new Error();
        const user = await res.json();
        showCabinet(user);
    } catch (e) {
        sessionStorage.removeItem('token');
        showLoginForm();
    }
}
async function showCabinet(user) {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('cabinet').style.display = 'block';
    document.getElementById('display-name').innerText = user.name;

    const adminPanel = document.getElementById('admin-actions');
    const imgTag = document.getElementById('secret-image');

    if (user.role === 'admin') {
        adminPanel.style.display = 'block';
        const res = await fetch('/api/private/maksim.png', {
            headers: { 'Authorization': 'Bearer ' + getToken() }
        });
        if (res.ok) {
            const blob = await res.blob();
            imgTag.src = URL.createObjectURL(blob);
            imgTag.style.display = 'block';
        }
    } else {
        adminPanel.style.display = 'none';
        imgTag.style.display = 'none';
    }
}
function showLoginForm() {
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('cabinet').style.display = 'none';
}
function logout() {
    sessionStorage.removeItem('token');
    render();
}
function showError(msg) { document.getElementById('error-msg').innerText = msg; }
document.getElementById('login-btn').onclick = login;
document.getElementById('logout-btn').onclick = logout;
render();