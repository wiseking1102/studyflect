#!/usr/bin/env node
/**
 * Import a rights-cleared StudyFlect question pack.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-question-bank.mjs ./pack.json
 *
 * Imports are intentionally created as DRAFT. A content editor must review
 * the source, answer key, explanation, syllabus mapping and rights evidence
 * before publishing. This script never publishes questions automatically.
 */
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const inputPath = process.argv[2];
if (!url || !key || !inputPath) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, then pass a JSON pack path.");
  process.exit(1);
}

const pack = JSON.parse(await readFile(inputPath, "utf8"));
const admin = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const allowedLicences = new Set(["original", "licensed", "public_domain", "permission"]);
const labels = ["A", "B", "C", "D"];
const required = (value, name) => {
  if (typeof value !== "string" || !value.trim()) throw new Error(name + " is required.");
  return value.trim();
};
const fail = (error, context) => {
  if (error) throw new Error(context + ": " + error.message);
};

if (!pack.source || !Array.isArray(pack.questions) || pack.questions.length === 0) {
  throw new Error("Pack must include source metadata and a non-empty questions array.");
}
const sourceTitle = required(pack.source.title, "source.title");
const sourceUrl = pack.source.url ? required(pack.source.url, "source.url") : null;
const publisher = required(pack.source.publisher, "source.publisher");
const licenceType = pack.rights?.licenceType;
const rightsEvidence = required(pack.rights?.evidence, "rights.evidence");
const contentType = pack.contentType ?? "original_practice";
const allowedContentTypes = new Set(["original_practice", "past_question", "licensed_practice"]);
if (!allowedContentTypes.has(contentType)) throw new Error("contentType must be original_practice, past_question or licensed_practice.");
if (!allowedLicences.has(licenceType)) throw new Error("rights.licenceType must be original, licensed, public_domain or permission.");
if (rightsEvidence.length < 20) throw new Error("rights.evidence must explain the authorship, permission or public-domain basis.");
if (contentType === "original_practice" && licenceType !== "original") {
  throw new Error("Original practice must use rights.licenceType=original.");
}
if (contentType === "past_question") {
  if (!Number.isInteger(pack.examYear) || pack.examYear < 2010 || pack.examYear > 2100) throw new Error("Past questions require a verified examYear.");
  if (!sourceUrl) throw new Error("Past questions require the exact source URL.");
  if (licenceType === "original") throw new Error("A historical JAMB paper cannot be imported as original content.");
  required(pack.rights?.holder, "rights.holder");
  if (!pack.questions.every((item) => item.questionNumber != null && String(item.questionNumber).trim())) {
    throw new Error("Every past question requires its verified source questionNumber.");
  }
}
if (pack.examYear != null && (!Number.isInteger(pack.examYear) || pack.examYear < 2010 || pack.examYear > 2100)) {
  throw new Error("examYear must be a valid four-digit year.");
}

const { data: subject, error: subjectError } = await admin
  .from("subject_catalogue").select("id,code,name")
  .eq("code", required(pack.subjectCode, "subjectCode")).eq("is_active", true).single();
fail(subjectError, "Find subject");

let { data: source, error: sourceError } = await admin
  .from("content_sources").select("id").eq("title", sourceTitle).limit(1).maybeSingle();
fail(sourceError, "Find source");
if (!source) {
  const inserted = await admin.from("content_sources")
    .insert({ title: sourceTitle, publisher, url: sourceUrl, note: pack.source.note ?? null })
    .select("id").single();
  fail(inserted.error, "Create source");
  source = inserted.data;
}

const batch = await admin.from("content_import_batches").insert({
  source_id: source.id,
  manifest: {
    subjectCode: subject.code,
    subjectName: subject.name,
    examYear: pack.examYear ?? null,
    contentType,
    requestedCount: pack.questions.length,
    licenceType,
    sourceTitle,
  },
  status: "started",
}).select("id").single();
fail(batch.error, "Create import batch");

let imported = 0;
try {
  for (const [index, item] of pack.questions.entries()) {
    required(item.externalKey, `questions[${index}].externalKey`);
    required(item.stem, `questions[${index}].stem`);
    required(item.explanation, `questions[${index}].explanation`);
    required(item.revisionTask, `questions[${index}].revisionTask`);
    if (!Array.isArray(item.options) || item.options.length !== 4) {
      throw new Error(`Question ${item.externalKey}: exactly four options are required.`);
    }
    const optionMap = new Map(item.options.map(option => [option.label, option]));
    if (labels.some(label => !optionMap.has(label)) || optionMap.size !== 4) {
      throw new Error(`Question ${item.externalKey}: options must be uniquely labelled A, B, C and D.`);
    }
    if (!labels.includes(item.correctOption)) throw new Error(`Question ${item.externalKey}: invalid correctOption.`);
    for (const label of labels) {
      required(optionMap.get(label).text, `Question ${item.externalKey} option ${label}`);
      required(optionMap.get(label).rationale, `Question ${item.externalKey} rationale ${label}`);
    }

    const fingerprint = createHash("sha256").update(JSON.stringify({
      subjectCode: subject.code, examYear: pack.examYear ?? null,
      contentType,
      stem: item.stem, options: item.options, correctOption: item.correctOption,
      explanation: item.explanation, revisionTask: item.revisionTask,
    })).digest("hex");
    const duplicate = await admin.from("question_versions").select("id")
      .eq("import_fingerprint", fingerprint).maybeSingle();
    fail(duplicate.error, "Check duplicate content");
    if (duplicate.data) continue;

    let { data: question, error: questionError } = await admin.from("questions")
      .select("id").eq("external_key", item.externalKey).maybeSingle();
    fail(questionError, "Find question");
    if (!question) {
      const created = await admin.from("questions").insert({
        external_key: item.externalKey, subject_id: subject.id,
        status: "draft", is_sample: false,
      }).select("id").single();
      fail(created.error, "Create question");
      question = created.data;
    } else {
      const updated = await admin.from("questions").update({
        subject_id: subject.id, status: "draft", is_sample: false,
      }).eq("id", question.id);
      fail(updated.error, "Set question to draft for review");
    }

    const latest = await admin.from("question_versions").select("version_number")
      .eq("question_id", question.id).order("version_number", { ascending: false }).limit(1).maybeSingle();
    fail(latest.error, "Read question version");
    const versionNumber = (latest.data?.version_number ?? 0) + 1;
    const version = await admin.from("question_versions").insert({
      question_id: question.id, version_number: versionNumber,
      stem: item.stem, difficulty: item.difficulty ?? 3,
      explanation: item.explanation, revision_task: item.revisionTask,
      is_sample: false, content_type: contentType, exam_year: pack.examYear ?? null,
      source_question_number: item.questionNumber ?? null,
      source_section: item.section ?? null, import_fingerprint: fingerprint,
    }).select("id").single();
    fail(version.error, "Create question version");

    const optionRows = labels.map((label, sort) => ({
      version_id: version.data.id, label, text: optionMap.get(label).text, sort_order: sort + 1,
    }));
    const options = await admin.from("question_options").insert(optionRows);
    fail(options.error, "Create options");
    const answer = await admin.from("answer_keys").insert({
      version_id: version.data.id, correct_option: item.correctOption,
      rationale_summary: item.explanation,
    });
    fail(answer.error, "Create answer key");
    const rationales = await admin.from("option_rationales").insert(labels.map(label => ({
      version_id: version.data.id, option_label: label, rationale: optionMap.get(label).rationale,
    })));
    fail(rationales.error, "Create option rationales");
    const rights = await admin.from("rights_records").insert({
      version_id: version.data.id, source_id: source.id,
      licence_type: licenceType, evidence: rightsEvidence,
      rights_holder: pack.rights?.holder ?? null,
      licence_url: pack.rights?.licenseUrl ?? null,
    });
    fail(rights.error, "Create rights record");
    const current = await admin.from("questions").update({
      current_version_id: version.data.id,
    }).eq("id", question.id);
    fail(current.error, "Set current version");
    imported += 1;
  }

  const completed = await admin.from("content_import_batches").update({
    status: "completed", imported_count: imported, completed_at: new Date().toISOString(),
  }).eq("id", batch.data.id);
  fail(completed.error, "Complete import batch");
  console.log(JSON.stringify({ batchId: batch.data.id, subject: subject.name, imported, skippedAsDuplicates: pack.questions.length - imported, status: "drafts_created_for_review" }, null, 2));
} catch (error) {
  await admin.from("content_import_batches").update({
    status: "failed", imported_count: imported, completed_at: new Date().toISOString(),
  }).eq("id", batch.data.id);
  throw error;
}
