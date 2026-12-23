import { describe, expect, it } from "vitest";
import { evaluateCalculatorExpression } from "@/components/exam/exam-calculator";

describe("exam calculator", () => {
  it("respects arithmetic precedence and brackets", () => {
    expect(evaluateCalculatorExpression("2+3*4")).toBe(14);
    expect(evaluateCalculatorExpression("(2+3)*4")).toBe(20);
  });

  it("evaluates percentages as a proportion", () => {
    expect(evaluateCalculatorExpression("10%*200")).toBe(20);
    expect(evaluateCalculatorExpression("200*10%")).toBe(20);
    expect(evaluateCalculatorExpression("25%")).toBe(0.25);
  });

  it("rejects division by zero and malformed expressions", () => {
    expect(evaluateCalculatorExpression("10/0")).toBeNull();
    expect(evaluateCalculatorExpression("2+(")).toBeNull();
    expect(evaluateCalculatorExpression("2**3")).toBeNull();
  });
});
