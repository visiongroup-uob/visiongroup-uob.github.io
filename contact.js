// Public professional addresses from faculty and university profiles.
const facultyEmailAddresses = {
  'Aleš Leonardis': 'a.leonardis@cs.bham.ac.uk',
  'Eyal Ofek': 'e.ofek@bham.ac.uk',
  'Hyung Jin Chang': 'h.j.chang@bham.ac.uk',
  'Jianbo Jiao': 'j.jiao@bham.ac.uk',
  'Massimiliano Di Luca': 'm.diluca@bham.ac.uk',
  'Jian Liu': 'j.liu.22@bham.ac.uk',
  'Alexander Krull': 'a.f.f.krull@bham.ac.uk',
  'Jinming Duan': 'jinming.duan@manchester.ac.uk',
  'Qingjie Meng': 'm.qingjie@bham.ac.uk',
  'Daniele Giunchi': 'd.giunchi@bham.ac.uk'
};

const contactDialog = document.querySelector('#faculty-contact');
const contactForm = document.querySelector('#faculty-contact-form');
const contactRecipient = document.querySelector('#contact-recipient');
const contactAddress = document.querySelector('#contact-address');
const contactSubject = document.querySelector('#contact-subject');
const contactMessage = document.querySelector('#contact-message');
const contactStatus = document.querySelector('#contact-status');
const contactCopy = contactForm.querySelector('.contact-copy');
const facultyRecipients = new Map();

for (const member of people) {
  if (member.group !== 'Faculty' && member.group !== 'Honorary Faculty') continue;
  if (!Object.hasOwn(facultyEmailAddresses, member.name)) continue;
  facultyRecipients.set(member.name, facultyEmailAddresses[member.name]);
  const label = member.group === 'Honorary Faculty'
    ? member.name + ' (Honorary Faculty)'
    : member.name;
  contactRecipient.add(new Option(label, member.name));
}

for (const button of document.querySelectorAll('.contact-trigger')) {
  button.addEventListener('click', () => {
    if (!contactSubject.value.trim()) contactSubject.value = button.dataset.contactSubject;
    contactStatus.textContent = '';
    contactDialog.showModal();
  });
}

contactDialog.querySelector('.contact-close').addEventListener('click', () => contactDialog.close());

contactRecipient.addEventListener('change', () => {
  const email = facultyRecipients.get(contactRecipient.value);
  contactAddress.textContent = email || '';
  contactAddress.hidden = !email;
  contactStatus.textContent = '';
});

for (const field of [contactSubject, contactMessage]) {
  field.addEventListener('input', () => {
    field.setCustomValidity('');
    contactStatus.textContent = '';
  });
}

function getFacultyEmailDraft() {
  const email = facultyRecipients.get(contactRecipient.value);
  const subject = contactSubject.value.trim();
  const message = contactMessage.value.trim();
  contactSubject.setCustomValidity(subject ? '' : 'Enter a subject.');
  contactMessage.setCustomValidity(message ? '' : 'Enter a message.');
  if (!contactForm.reportValidity() || !email) return null;
  return { email, subject, message };
}

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const draft = getFacultyEmailDraft();
  if (!draft) return;

  const subject = encodeURIComponent(draft.subject);
  const body = encodeURIComponent(draft.message.replace(/\r?\n/g, '\r\n'));
  contactStatus.textContent = 'If your email app does not open, use Copy draft or copy the address and message manually.';
  window.location.href = `mailto:${draft.email}?subject=${subject}&body=${body}`;
});

if (navigator.clipboard) {
  contactCopy.hidden = false;
  contactCopy.addEventListener('click', async () => {
    const draft = getFacultyEmailDraft();
    if (!draft) return;

    try {
      await navigator.clipboard.writeText(`To: ${draft.email}\nSubject: ${draft.subject}\n\n${draft.message}`);
      contactStatus.textContent = 'Draft copied. Paste it into an email to the selected faculty member.';
    } catch {
      contactStatus.textContent = 'Copy the address, subject and message manually into your email app.';
    }
  });
}
