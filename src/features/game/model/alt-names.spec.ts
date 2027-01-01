import { describe, expect, it } from 'vitest';
import { otherNames } from './alt-names';

describe('otherNames', () => {
  it("drops the page's own name, blanks and repeats", () => expect(otherNames('Blox Fruits', ['blox fruits', 'BF', ' bf ', ''])).toEqual(['BF']));

  it('drops search phrases', () => {
    const phrases = ['code blox fruit', 'Blox Fruit Codes', 'giftcode blox', 'blox gift code', 'Mã quà tặng Blox', 'nhập mã'];
    expect(otherNames('Blox Fruits', phrases)).toEqual([]);
  });

  it('keeps real names, also ones that only contain the letters', () => {
    const names = ['Blox Piece', 'đảo trái ác quỷ', 'Codename: Fruit', 'Mãnh Thú', 'Decoder'];
    expect(otherNames('Blox Fruits', names)).toEqual(names);
  });
});
