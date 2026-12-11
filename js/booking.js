// Builds the WhatsApp booking link. Shared by the page and the tests.
(function (root) {
  const NUMBER = '27814919771'; // 081 491 9771 (WhatsApp only)

  function buildMessage({ name = '', service = '', when = '', friend = false } = {}) {
    const lines = [
      "Hi J's Beauty Salon, I'd like to book an appointment.",
      '',
      `Name: ${name.trim() || 'Not given'}`,
      `Service: ${service.trim() || 'Not sure yet'}`,
    ];
    if (when.trim()) lines.push(`Preferred day & time: ${when.trim()}`);
    if (friend) lines.push("I'm bringing a friend (month-end balloon promo).");
    lines.push('', 'Sent from the J\'s Beauty Salon website');
    return lines.join('\n');
  }

  function whatsappUrl(details) {
    const text = details ? `?text=${encodeURIComponent(buildMessage(details))}` : '';
    return `https://wa.me/${NUMBER}${text}`;
  }

  const api = { NUMBER, buildMessage, whatsappUrl };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JSBooking = api;
})(this);
