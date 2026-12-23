import { describe, expect, it } from 'vitest';
import { auDollar, champ, court, definirVoile, dollars, libelleSur, lireMontant } from './argent.ts';

const net = (t: string) => t.replace(/\s/g, ' ');

describe('montants en cents', () => {
  it('lit la virgule, le point, les espaces et le signe $', () => {
    expect(lireMontant('12,50')).toBe(1250);
    expect(lireMontant('12.5 $')).toBe(1250);
    expect(lireMontant('1 250')).toBe(125000);
    expect(lireMontant(',75')).toBe(75);
    expect(lireMontant('12,')).toBe(1200);
    expect(lireMontant('0,29')).toBe(29);
  });
  it('refuse ce qui n’est pas un montant', () => {
    for (const t of ['', ',', 'abc', '-5', '1,234', '1.2.3', '100000000']) expect(lireMontant(t)).toBeNull();
  });
  it('affiche en dollars canadiens', () => {
    expect(net(dollars(125000))).toBe('1 250 $');
    expect(net(dollars(1205))).toBe('12,05 $');
    expect(net(dollars(-500))).toBe('−5 $');
    expect(net(dollars(-0))).toBe('0 $');
    expect(net(court(570000))).toBe('5,7 k');
    expect(champ(125050)).toBe('1 250,50');
    expect(lireMontant(champ(125050))).toBe(125050);
    expect(champ(0)).toBe('');
    expect(auDollar(3499)).toBe(3400);
    expect(auDollar(-5910)).toBe(-5910); // un dépassement n'est jamais grossi
  });
  it('voile l’affichage, jamais les champs', () => {
    definirVoile(() => true);
    expect(net(dollars(125000))).toBe('••• $');
    expect(court(125000)).toBe('•••');
    expect(champ(125000)).toBe('1 250');
    definirVoile(() => false);
    expect(net(dollars(100))).toBe('1 $');
  });
  it('refuse les numéros de compte ou de carte dans un libellé', () => {
    for (const t of ['Compte 1234567', 'carte 4111 1111 1111 1111', '00-12-34-56']) expect(libelleSur(t)).toBe(false);
    for (const t of ['Épicerie', 'Salle 2028', 'Bus 24', '']) expect(libelleSur(t)).toBe(true);
  });
});
