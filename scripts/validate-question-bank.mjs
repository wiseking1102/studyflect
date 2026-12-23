#!/usr/bin/env node
import fs from "node:fs";

const SUBJECT_CODES = new Set([
  "ENG", "AGR", "ARB", "ART", "BIO", "CHM", "CRS", "COM", "ECO", "FRE",
  "GEO", "GOV", "HAU", "HIS", "HEC", "IGB", "IRS", "LIT", "MTH", "MUS",
  "PHY", "POA", "YOR",
]);
const OPTION_KEYS = ["A", "B", "C", "D"];
const RIGHTS = new Set(["original", "licensed", "permission", "public_domain"]);

function fail(message) {
  console.error(`✗ ${message}`);
  process.exitCode = 1;
}

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/validate-question-bank.mjs <questions.json>");
  process.exit(2);
}

let payload;
try {
  payload = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (error) {
  console.error(`Could not read valid JSON: ${error.message}`);
  process.exit(2);
}

const questions = Array.isArray(payload) ? payload : payload.questions;
if (!Array.isArray(questions) || questions.length === 0) {
  console.error("Expected a non-empty questions array.");
  process.exit(2);
}

const seen = new Set();
let errors = 0;
for (const [index, q] of questions.entries()) {
  const label = q?.id || `row ${index + 1}`;
  const before = process.exitCode || 0;
  const check = (condition, message) => {
    if (!condition) {
      errors += 1;
      fail(`${label}: ${message}`);
    }
  };

  check(q && typeof q === "object" && !Array.isArray(q), "must be an object");
  if (!q || typeof q !== "object" || Array.isArray(q)) continue;
  check(typeof q.id === "string" && q.id.trim(), "id is required");
  if (q.id) {
    check(!seen.has(q.id), "duplicate id");
    seen.add(q.id);
  }
  check(SUBJECT_CODES.has(q.subjectCode), "unknown subjectCode");
  check(["original", "past_question"].includes(q.type), "type must be original or past_question");
  if (q.type === "past_question") {
    check(Number.isInteger(q.year) && q.year >= 2019 && q.year <= 2026, "past_question year must be 2019–2026");
  }
  check(typeof q.stem === "string" && q.stem.trim(), "stem is required");
  check(q.options && typeof q.options === "object", "options object is required");
  if (q.options) {
    check(OPTION_KEYS.every((key) => typeof q.options[key] === "string" && q.options[key].trim()), "all four A–D options are required");
  }
  check(OPTION_KEYS.includes(q.correctOption), "correctOption must be A, B, C or D");
  check(typeof q.explanation === "string" && q.explanation.trim(), "explanation is required");
  check(typeof q.revisionTask === "string" && q.revisionTask.trim(), "revisionTask is required");
  check(typeof q.topicCode === "string" && q.topicCode.trim(), "topicCode is required");
  check(q.source && typeof q.source === "object", "source record is required");
  check(q.rights && RIGHTS.has(q.rights.type), "valid rights.type is required");
  if (q.rights && q.rights.type !== "original") {
    check(typeof q.rights.evidence === "string" && q.rights.evidence.trim(), "non-original content needs rights.evidence");
  }
  check(q.review === "draft", "new imports must remain draft until human review");
  if ((process.exitCode || 0) < before) process.exitCode = before;
}

if (errors === 0) {
  console.log(`✓ ${questions.length} question record(s) passed structural validation.`);
  console.log("This is not a content, answer-key, authenticity or copyright review.");
} else {
  console.error(`Found ${errors} validation error(s) across ${questions.length} record(s).`);
}
