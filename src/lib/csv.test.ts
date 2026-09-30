import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";

const columns = [
  { header: "Ім'я", key: "name" },
  { header: "Email", key: "email" },
];

describe("toCsv", () => {
  it("пише заголовок і рядки, розділяючи рядки \\r\\n без кінцевого переносу", () => {
    const csv = toCsv(columns, [
      { name: "Олена", email: "olena@x.test" },
      { name: "Іван", email: "ivan@x.test" },
    ]);
    expect(csv).toBe("Ім'я,Email\r\nОлена,olena@x.test\r\nІван,ivan@x.test");
  });

  it("для порожнього списку повертає лише заголовок", () => {
    expect(toCsv(columns, [])).toBe("Ім'я,Email");
  });

  it("беремо в лапки поля з комою, лапкою або переносом; лапки подвоюємо", () => {
    const csv = toCsv(columns, [{ name: 'Петренко, "Пет"', email: "a\nb" }]);
    expect(csv).toBe("Ім'я,Email\r\n\"Петренко, \"\"Пет\"\"\",\"a\nb\"");
  });

  it("лапкує й заголовки зі спецсимволами", () => {
    expect(toCsv([{ header: "A,B", key: "x" }], [])).toBe('"A,B"');
  });

  it("null, undefined і відсутні ключі стають порожнім полем", () => {
    const csv = toCsv(columns, [{ name: null }, { email: undefined }, {}]);
    expect(csv).toBe("Ім'я,Email\r\n,\r\n,\r\n,");
  });

  it("числа й булеві пишуться як є, включно з від'ємними", () => {
    const csv = toCsv(
      [
        { header: "n", key: "n" },
        { header: "b", key: "b" },
      ],
      [{ n: -5, b: true }],
    );
    expect(csv).toBe("n,b\r\n-5,true");
  });

  it("дати пишуться в ISO-форматі", () => {
    const csv = toCsv([{ header: "d", key: "d" }], [{ d: new Date("2026-09-30T12:00:00.000Z") }]);
    expect(csv).toBe("d\r\n2026-09-30T12:00:00.000Z");
  });

  it("нейтралізує CSV-ін'єкцію формул: рядки з = + - @ табом або CR на початку отримують апостроф", () => {
    const values = ["=1+1", "+1", "-1", "@SUM(A1)", "\tcmd", "\rcmd"];
    for (const value of values) {
      const csv = toCsv([{ header: "v", key: "v" }], [{ v: value }]);
      const line = csv.split("\r\n").slice(1).join("\r\n");
      expect(line.replace(/^"|"$/g, "")).toBe(`'${value}`);
    }
  });

  it("апостроф додається ДО лапкування, а звичайний текст не змінюється", () => {
    expect(toCsv([{ header: "v", key: "v" }], [{ v: "=1,2" }])).toBe("v\r\n\"'=1,2\"");
    expect(toCsv([{ header: "v", key: "v" }], [{ v: "звичайний текст" }])).toBe("v\r\nзвичайний текст");
  });

  it("з bom: true додає BOM на початку (для Excel)", () => {
    expect(toCsv(columns, [], { bom: true })).toBe("﻿Ім'я,Email");
    expect(toCsv(columns, []).startsWith("﻿")).toBe(false);
  });
});
