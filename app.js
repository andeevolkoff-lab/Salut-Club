(function(){
  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
  if (tg) { try { tg.ready(); tg.expand && tg.expand(); } catch(e){} }

  const user = tg?.initDataUnsafe?.user || null;
  const nameEl = document.getElementById('name');
  const unameEl = document.getElementById('username');
  const avatarEl = document.getElementById('avatar');
  const btn = document.getElementById('btn-continue');
  const warn = document.getElementById('warn');
  const actionsGuest = document.getElementById('actions-guest');
  const actionsAuthed = document.getElementById('actions-authed');

  if (user) {
    const name = (user.first_name || '') + (user.last_name ? (' ' + user.last_name) : '');
    nameEl.textContent = name || 'Гость';
    if (user.username) { unameEl.textContent = '@' + user.username; }
    if (user.photo_url) { avatarEl.src = user.photo_url; avatarEl.style.display = 'block'; }
  }

  async function login() {
    if (!tg?.initData) { warn.style.display = 'block'; return; }
    btn.disabled = true; btn.textContent = 'Загрузка...';
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: tg.initData })
      });
      const j = await r.json();
      if (j?.ok) {
        actionsGuest.classList.add('hidden');
        actionsAuthed.classList.remove('hidden');
      } else {
        alert('Ошибка авторизации: ' + (j?.error || 'unknown'));
      }
    } catch (e) {
      console.error(e);
      alert('Не удалось подключиться к серверу.');
    } finally {
      btn.disabled = false; btn.textContent = 'Продолжить';
    }
  }

  btn.addEventListener('click', login);
})();