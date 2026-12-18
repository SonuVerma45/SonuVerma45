import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "./server.js";
import { ObjectId } from "mongodb";
test("application API validation and CRUD with in-memory collection double", async (t) => {
  const data = new Map();
  const db = {
    find: () => ({
      sort: () => ({ toArray: () => Array.from(data.values()) }),
    }),
    insertOne: (j) => {
      let insertedId = new ObjectId();
      data.set(String(insertedId), { ...j, _id: insertedId });
      return { insertedId };
    },
    updateOne: ({ _id }, { $set }) => {
      let k = String(_id);
      if (!data.has(k)) return { matchedCount: 0 };
      data.set(k, { ...$set, _id });
      return { matchedCount: 1 };
    },
    deleteOne: ({ _id }) => ({ deletedCount: data.delete(String(_id)) }),
  };
  const server = createApp(db).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const call = (method = "GET", body, path = "") =>
    fetch("http://127.0.0.1:" + server.address().port + "/api/jobs" + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const j = {
    company: "Acme",
    role: "Developer",
    location: "",
    status: "Applied",
    date: "2026-12-01",
    next: "",
    notes: "",
  };
  for (const bad of [
    { role: " " },
    { date: "2026-02-31" },
    { status: "Other" },
    { _id: 5 },
  ])
    assert.equal((await call("POST", { ...j, ...bad })).status, 400);
  const r = await call("POST", j);
  assert.equal(r.status, 201);
  const path = "/" + (await r.json())._id;
  assert.equal(
    (await call("PUT", { ...j, status: "Offer" }, path)).status,
    204,
  );
  assert.equal((await (await call()).json())[0].status, "Offer");
  assert.equal((await call("DELETE", j, path)).status, 204);
  assert.equal((await call("DELETE", j, path)).status, 404);
  assert.deepEqual(await (await call()).json(), []);
});
