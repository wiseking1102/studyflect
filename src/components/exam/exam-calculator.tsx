"use client";

import { useState } from "react";
import { Calculator as CalculatorIcon, Delete, X } from "lucide-react";

export function evaluateCalculatorExpression(input: string): number | null {
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+|[+\-*/()%])/g);
  if (!tokens || tokens.join("") !== input.replace(/\s/g, "")) return null;
  let index = 0;
  const expression = (): number => {
    let value = term();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const op = tokens[index++];
      const right = term();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  };
  const term = (): number => {
    let value = factor();
    while (tokens[index] === "*" || tokens[index] === "/") {
      const op = tokens[index++];
      const right = factor();
      if (op === "/" && right === 0) throw new Error("Division by zero");
      value = op === "*" ? value * right : value / right;
    }
    return value;
  };
  const factor = (): number => {
    const token = tokens[index++];
    if (token === "+" || token === "-") return token === "-" ? -factor() : factor();
    if (token === "(") {
      const value = expression();
      if (tokens[index++] !== ")") throw new Error("Missing closing bracket");
      return value;
    }
    let value = Number(token);
    if (!Number.isFinite(value)) throw new Error("Invalid number");
    while (tokens[index] === "%") {
      index += 1;
      value /= 100;
    }
    return value;
  };
  try {
    const result = expression();
    if (index !== tokens.length || !Number.isFinite(result)) return null;
    return Number(result.toPrecision(12));
  } catch {
    return null;
  }
}

export function ExamCalculator() {
  const [open, setOpen] = useState(false);
  const [display, setDisplay] = useState("0");
  const [justCalculated, setJustCalculated] = useState(false);
  const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "(", ")", "AC", "⌫", "%", "+", "−", "×", "÷", "="];

  const press = (key: string) => {
    if (key === "AC") { setDisplay("0"); setJustCalculated(false); return; }
    if (key === "⌫") { setDisplay((v) => v.length <= 1 ? "0" : v.slice(0, -1)); setJustCalculated(false); return; }
    if (key === "=") {
      const result = evaluateCalculatorExpression(display.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-"));
      if (result !== null) { setDisplay(String(result)); setJustCalculated(true); }
      return;
    }
    const value = key === "×" ? "*" : key === "÷" ? "/" : key === "−" ? "-" : key;
    setDisplay((previous) => justCalculated && /[0-9.(]/.test(value) ? value : previous === "0" ? value : previous + value);
    setJustCalculated(false);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-md border border-white/35 bg-[#f2a900] px-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400" aria-label="Open calculator">
        <CalculatorIcon className="size-4" /> Calculator
      </button>
      {open ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-label="Exam calculator" className="w-full max-w-xs overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#07834b] px-4 py-3 text-white">
              <div className="flex items-center gap-2 text-sm font-bold"><CalculatorIcon className="size-4" /> On-screen calculator</div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close calculator" className="rounded p-1 hover:bg-white/15"><X className="size-4" /></button>
            </div>
            <div className="bg-slate-100 p-3">
              <output aria-live="polite" className="block min-h-14 break-all rounded-md border border-slate-300 bg-white px-3 py-3 text-right font-mono text-2xl text-slate-900">{display}</output>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {keys.map((key, index) => (
                  <button key={index} type="button" onClick={() => press(key)} className={`min-h-12 rounded-md border text-base font-semibold transition active:scale-95 ${key === "=" ? "bg-[#f2a900] text-slate-950 border-[#d89500] hover:bg-amber-400" : ["AC", "⌫"].includes(key) ? "bg-[#dce8f5] text-[#073b78] border-[#b9cde2]" : ["+", "−", "×", "÷", "%"].includes(key) ? "bg-[#0b559f] text-white border-[#084781] hover:bg-[#084781]" : "bg-white text-slate-900 border-slate-300 hover:bg-slate-50"}`}>
                    {key === "⌫" ? <Delete className="mx-auto size-4" /> : key}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-center text-xs text-slate-500">Basic arithmetic · brackets · percentages</p>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
