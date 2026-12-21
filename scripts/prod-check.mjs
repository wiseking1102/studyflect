import https from "node:https";

const REF = "frdzdwvwrxtqexegoetb";
const SUPABASE = `https://${REF}.supabase.co`;
const SITE = "uniprep-tau.vercel.app";
const PUB = "sb_publishable_8JgmzCdZQHYNV7NPgtNg5Q_3dsQjEiB";
const SECRET = process.env.UNIPREP_SECRET_KEY;

const agent = new https.Agent({
  lookup: (_host, opts, cb) => {
    const address = "216.198.79.1";
    if (opts && opts.all) cb(null, [{ address, family: 4 }]);
    else cb(null, address, 4);
  },
});

function request(url, options = {}, body) {
  const target = new URL(url);
  const isVercel = target.hostname === SITE;
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: target.hostname,
        path: target.pathname + target.search,
        method: options.method ?? "GET",
        headers: options.headers,
        agent: isVercel ? agent : undefined,
        servername: target.hostname,
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      },
    );
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

const email = `smoke.${Date.now()}@example.com`;
const signup = await request(
  `${SUPABASE}/auth/v1/signup`,
  {
    method: "POST",
    headers: { apikey: PUB, "content-type": "application/json" },
  },
  JSON.stringify({ email, password: "TestPass12345" }),
);
if (signup.status !== 200) throw new Error(`signup ${signup.status} ${signup.body}`);
const session = JSON.parse(signup.body);
if (!session.access_token) throw new Error("no session: email confirmation is on");
const uid = session.user.id;
const cookie = `sb-${REF}-auth-token=base64-${Buffer.from(
  JSON.stringify(session),
).toString("base64url")}`;
const headers = { cookie, "content-type": "application/json" };
const cleanup = async () => {
  if (!SECRET) return;
  await request(`${SUPABASE}/auth/v1/admin/users/${uid}`, {
    method: "DELETE",
    headers: { apikey: SECRET, authorization: `Bearer ${SECRET}` },
  });
};
console.log("signup: ok", uid);

try {
  const start = await request(
    `https://${SITE}/api/attempts`,
    { method: "POST", headers },
    JSON.stringify({ mode: "mock" }),
  );
  console.log("start:", start.status, start.body.slice(0, 160));
  if (start.status !== 200) throw new Error("start failed");
  const { attemptId } = JSON.parse(start.body);

  const exam = await request(`https://${SITE}/mock/${attemptId}`, { headers });
  console.log(
    "exam page:",
    exam.status,
    /Question 1 of/.test(exam.body) ? "has question counter" : "no counter",
    exam.body.length,
  );

  const submit = await request(
    `https://${SITE}/api/attempts/${attemptId}/submit`,
    { method: "POST", headers },
    "{}",
  );
  console.log("submit:", submit.status, submit.body.slice(0, 200));

  const results = await request(`https://${SITE}/results/${attemptId}`, {
    headers,
  });
  console.log("results page:", results.status, results.body.length);
} finally {
  await cleanup();
  console.log("cleanup: done");
}
