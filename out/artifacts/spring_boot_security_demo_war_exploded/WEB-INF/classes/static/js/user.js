// src/main/resources/static/js/user.js

window.addEventListener('load', async () => {
    // Получаем текущего пользователя
    const u = await (await fetch('/api/user/me')).json();

    // Заполняем navbar
    document.getElementById('current-email').innerText = u.email;
    document.getElementById('current-roles').innerText = u.roles.map(r => r.name).join(', ');

    // Заполняем таблицу
    document.getElementById('u-id').innerText        = u.id;
    document.getElementById('u-firstName').innerText = u.firstName;
    document.getElementById('u-lastName').innerText  = u.lastName;
    document.getElementById('u-age').innerText       = u.age;
    document.getElementById('u-email').innerText     = u.email;
    document.getElementById('u-roles').innerText     = u.roles.map(r => r.name).join(', ');
});
