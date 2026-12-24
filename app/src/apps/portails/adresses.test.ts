import { describe, expect, it } from 'vitest';
import { adresseSure, lienTel, lienWhatsApp } from './adresses.ts';

describe('adresses permises', () => {
  it('accepte le web, le téléphone, le courriel, les messages et les applications connues', () => {
    expect(adresseSure('https://claude.ai/new')).toBe('https://claude.ai/new');
    expect(adresseSure('  perplexity.ai ')).toBe('https://perplexity.ai/');
    expect(adresseSure('exemple.com:8080/a?b=1')).toBe('https://exemple.com:8080/a?b=1');
    for (const u of ['http://exemple.com/', 'tel:+15145550100', 'sms:', 'mailto:a@exemple.com', 'mailto:', 'whatsapp://send', 'tg://resolve', 'fb-messenger://', 'zoommtg://zoom.us/join'])
      expect(adresseSure(u), u).not.toBeNull();
  });
  it('refuse ce qui pourrait exécuter ou tromper', () => {
    for (const u of [
      'javascript:alert(1)', 'JavaScript:alert(1)', '  javascript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:alert(1)', 'javascript://exemple.com/%0Aalert(1)',
      'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox', 'file:///etc/passwd', 'blob:https://exemple.com/x', 'about:blank', 'intent://x', 'inconnu:abc',
      '\u0001javascript:alert(1)', '//exemple.com', '/chemin', 'exemple', '', '   ', 'https://', 'https:exemple.com', 'https://moi:secret@exemple.com/',
      'https://exe mple.com', 'tel:abc', 'mailto:<x>', 'whatsapp:a b'
    ]) expect(adresseSure(u), JSON.stringify(u)).toBeNull();
    expect(adresseSure(undefined)).toBeNull();
    expect(adresseSure(12)).toBeNull();
  });
});

describe('écrire et appeler', () => {
  it('ne fabrique un lien WhatsApp qu’avec l’indicatif', () => {
    expect(lienWhatsApp('+1 (514) 555-0100')).toBe('https://wa.me/15145550100');
    expect(lienWhatsApp('00 237 6 99 00 00 00')).toBe('https://wa.me/237699000000');
    expect(lienWhatsApp('514 555 0100')).toBeNull();
    expect(lienWhatsApp('')).toBeNull();
    expect(lienTel('514 555-0100')).toBe('tel:5145550100');
    expect(lienTel('+237 699 00 00 00', 'sms')).toBe('sms:+237699000000');
    expect(lienTel('abc')).toBeNull();
  });
});
