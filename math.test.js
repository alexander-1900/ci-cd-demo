import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculate } from "./public/math.js";

describe("Math Operations", () => {
  it("adds two numbers correctly", () => {
    assert.equal(calculate(2, 3, "+"), 5);
    assert.equal(calculate(-4, 10, "+"), 6);
  });

  it("subtracts two numbers correctly", () => {
    assert.equal(calculate(10, 4, "-"), 6);
  });

  it("multiplies two numbers correctly", () => {
    assert.equal(calculate(3, 7, "*"), 21);
  });

  it("divides two numbers correctly", () => {
    assert.equal(calculate(10, 2, "/"), 5);
    assert.equal(calculate(5, 2, "/"), 2.5);
  });

  it("throws an error when dividing by zero", () => {
    assert.throws(() => calculate(10, 0, "/"), {
      message: "Cannot divide by zero",
    });
  });

  it("throws an error for invalid inputs or operators", () => {
    assert.throws(() => calculate(NaN, 5, "+"), {
      message: "Inputs must be valid numbers",
    });
    assert.throws(() => calculate(5, 5, "%"), {
      message: "Unsupported operator: %",
    });
  });
});