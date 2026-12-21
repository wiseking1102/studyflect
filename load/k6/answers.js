import http from "k6/http";
import { check, sleep } from "k6";

/**
 * Answer-write load test for staging. Do not run against production.
 *
 * Planning load: 390,812 completions in 7 days is about 0.65 per second. At
 * 30 answers each with a 30x peak, expect about 600 answer writes per second.
 * Load test to twice the agreed peak.
 *
 * Usage:
 *   k6 run -e BASE_URL=https://staging.example -e TOKEN=... -e ATTEMPT_ID=... \
 *     -e QUESTION_IDS=q1,q2,q3 load/k6/answers.js
 */

export const options = {
  scenarios: {
    answers: {
      executor: "ramping-arrival-rate",
      startRate: 10,
      timeUnit: "1s",
      preAllocatedVUs: 50,
      maxVUs: 400,
      stages: [
        { target: 100, duration: "2m" },
        { target: 600, duration: "5m" },
        { target: 1200, duration: "5m" },
        { target: 600, duration: "2m" },
        { target: 0, duration: "1m" },
      ],
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<300"],
  },
};

const baseUrl = __ENV.BASE_URL;
const token = __ENV.TOKEN;
const attemptId = __ENV.ATTEMPT_ID;
const questionIds = (__ENV.QUESTION_IDS ?? "").split(",").filter(Boolean);

export default function () {
  if (!baseUrl || !token || !attemptId || questionIds.length === 0) {
    throw new Error("Set BASE_URL, TOKEN, ATTEMPT_ID and QUESTION_IDS.");
  }

  const index = __ITER % questionIds.length;
  const payload = JSON.stringify({
    questionId: questionIds[index],
    option: ["A", "B", "C", "D"][__ITER % 4],
    clientSeq: Date.now() * 10 + (__ITER % 10),
  });

  const response = http.patch(`${baseUrl}/api/attempts/${attemptId}/answer`, payload, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  check(response, {
    "saved or rejected cleanly": (res) => res.status === 200 || res.status === 409,
  });

  sleep(0.2);
}
