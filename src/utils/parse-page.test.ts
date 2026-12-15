import assert from "node:assert/strict";
import test from "node:test";
import { pageWindow, parsePageParam } from "./parse-page";

test("páginas inválidas e parâmetros repetidos voltam ao início", () => {
  for (const input of [
    undefined,
    ["2", "3"],
    "",
    "abc",
    "2abc",
    "-1",
    "0",
    "1.5",
    "1e2",
    "9007199254740992",
  ]) {
    assert.equal(parsePageParam(input), 1);
  }
  assert.equal(parsePageParam("2"), 2);
});

test("deslocamento limitado ao total, inclusive sem registros", () => {
  assert.equal(pageWindow(2, 11).offset, 10);
  assert.equal(pageWindow(Number.MAX_SAFE_INTEGER, 20).page, 2);
  assert.equal(pageWindow(NaN, 99).page, 1);
  assert.deepEqual(pageWindow(4, 0), {
    page: 1,
    total: 0,
    offset: 0,
    pageCount: 1,
    pageSize: 10,
  });
});
