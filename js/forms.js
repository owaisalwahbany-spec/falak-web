// نموذج تعليمي محلي. لا يُستخدم كخدمة مصادقة فعلية.
const form = document.querySelector('form');
const isContact = form.id === 'contactForm';
const isSignup = form.id === 'signupForm';
const fields = Array.from(form.querySelectorAll('input, textarea'));

function feedback(input, message) {
  input.setAttribute('aria-invalid', String(Boolean(message)));
  input.closest('.field').classList.toggle('error', Boolean(message));
  document.getElementById(input.id + '-error').textContent = message;
}
function validate(input) {
  const text = input.value.trim();
  let error = '';
  if (!text) error = 'هذا الحقل مطلوب.';
  else if (
    input.id === 'fullName' &&
    (!/^[\p{L}\p{M} .'-]+$/u.test(text) || (text.match(/\p{L}/gu) || []).length < 2)
  )
    error = 'أدخل اسمًا صحيحًا بالحروف.';
  else if (
    input.id === 'email' &&
    (input.validity.typeMismatch || !/^\S+@[^@\s]+\.[^@\s.]{2,}$/u.test(text))
  )
    error = 'أدخل بريدًا إلكترونيًا صالحًا.';
  else if (
    input.id === 'password' &&
    (input.value.length < 8 || !/[\p{L}]/u.test(text) || !/[\p{N}]/u.test(text))
  )
    error = 'اكتب ثمانية أحرف على الأقل، بينها حرف ورقم.';
  else if (input.id === 'confirm' && input.value !== form.querySelector('#password').value)
    error = 'كلمتا المرور غير متطابقتين.';
  else if (input.id === 'message' && text.length < 10) error = 'اكتب رسالة من عشرة أحرف على الأقل.';
  feedback(input, error);
  return !error;
}
fields.forEach((input) => {
  input.addEventListener('blur', () => validate(input));
  input.addEventListener('input', () => {
    feedback(input, '');
    $('.form-status').empty();
  });
});
$('.show-pass').on('click', function () {
  const input = this.previousElementSibling;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  this.setAttribute('aria-pressed', String(show));
});

// حفظ ناتج الاشتقاق والملح فقط دون حفظ كلمة المرور.
async function derive(password, salt) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bytes = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000, salt: new Uint8Array(salt) },
    material,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const invalid = fields.filter((input) => !validate(input));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  const mail = form.querySelector('#email').value.trim().toLowerCase();
  const name = form.querySelector('#fullName')?.value.trim();
  const status = form.querySelector('.form-status');
  if (isContact) {
    const body = form.querySelector('#message').value.trim() + '\n\n' + name + '\n' + mail;
    const subject = encodeURIComponent('رسالة من موقع فَلَك');
    location.href = 'mailto:?subject=' + subject + '&body=' + encodeURIComponent(body);
    notify('أضف عنوان المستلم وأكمل الإرسال من تطبيق البريد.');
    return;
  }
  const submit = form.querySelector('[type=submit]');
  submit.disabled = true;
  try {
    if (!window.crypto?.subtle) {
      status.textContent = 'شغّل الموقع على localhost أو HTTPS لتجربة الحساب.';
      return;
    }
    const key = accountKey(mail);
    const current = JSON.parse(localStorage.getItem(key));
    const password = form.querySelector('#password').value;
    if (isSignup) {
      if (current) {
        status.textContent = 'هذا البريد مسجّل على الجهاز. سجّل الدخول.';
        return;
      }
      const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
      const verifier = await derive(password, salt);
      localStorage.setItem(key, JSON.stringify({ name, salt, verifier }));
    } else if (!current || current.verifier !== (await derive(password, current.salt))) {
      status.textContent = 'البريد أو كلمة المرور غير صحيحة. تأكد من إنشاء حساب في هذا المتصفح.';
      return;
    }
    sessionStorage.setItem('falak.active', mail);
    sessionStorage.setItem('falak.welcome', isSignup ? 'تم إنشاء حسابك التجريبي.' : 'تم تسجيل الدخول.');
    location.assign('../index.html');
  } catch (error) {
    status.textContent = 'تعذّر استخدام الحساب المحلي. تأكد من السماح بتخزين البيانات في المتصفح.';
  } finally {
    submit.disabled = false;
  }
});
