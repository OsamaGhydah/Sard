// Masks contact details for display: "••47" and "a•••z@mail.com".
// If the backend already sent a masked value, it is shown as is.

export const maskPhone = (phone?: string) => {
  if (!phone) return '';
  if (phone.includes('*') || phone.includes('•')) return phone;
  const digits = phone.replace(/\s/g, '');
  return `••${digits.slice(-2)}`;
};

export const maskEmail = (email?: string) => {
  if (!email) return '';
  if (email.includes('*') || email.includes('•')) return email;
  const [name, domain] = email.split('@');
  if (!domain) return email;
  if (name.length <= 2) return `${name[0]}•@${domain}`;
  return `${name[0]}•••${name[name.length - 1]}@${domain}`;
};
