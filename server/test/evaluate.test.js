import test from "node:test";
import assert from "node:assert/strict";
import { evaluateExpression } from "../src/evaluate.js";

function assertClose(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} should be close to ${expected}`);
}

test("evaluates arithmetic with precedence, parentheses, unary values, and powers", () => {
  assert.equal(evaluateExpression("2 + 3 * 4"), 14);
  assert.equal(evaluateExpression("(2 + 3) * 4"), 20);
  assert.equal(evaluateExpression("-2^2"), -4);
  assert.equal(evaluateExpression("2^3^2"), 512);
});

test("supports common scientific functions and angle modes", () => {
  assertClose(evaluateExpression("sin(30)", "DEG"), 0.5);
  assertClose(evaluateExpression("sin(pi/6)", "RAD"), 0.5);
  assert.equal(evaluateExpression("sqrt(81) + cbrt(27)"), 12);
  assert.equal(evaluateExpression("fact(5) + 3!"), 126);
  assert.equal(evaluateExpression("log10(1000) + ln(e)"), 4);
});

test("evaluates logarithms in any valid base", () => {
  assert.equal(evaluateExpression("log(64, 2)"), 6);
  assert.equal(evaluateExpression("log(100)"), 2);
  assertClose(evaluateExpression("log(81, 3)"), 4);
  assertClose(evaluateExpression("log(8, 0.5)"), -3);
});

test("rejects malformed expressions and invalid mathematical domains", () => {
  for (const expression of [
    "2 / 0",
    "log(0)",
    "log(10, 1)",
    "log(-2, 10)",
    "sqrt(-1)",
    "fact(2.5)",
    "tan(90)",
    "2 +",
    "alert(1)",
    "1 + @"
  ]) {
    assert.throws(() => evaluateExpression(expression), { name: "Error" }, expression);
  }
});

test("requires a supported angle unit", () => {
  assert.throws(() => evaluateExpression("sin(30)", "GRAD"), /Angle unit/);
});
