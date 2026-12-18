import assert from "node:assert/strict";
import { test } from "node:test";
import { GET, POST } from "../src/app/api/visitors/route";
import { getDb } from "../src/lib/db";

const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";
const safari = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

test("visitor API counts browser posts and only reads for crawlers", async (t) => {
  process.env.TURSO_DATABASE_URL = "https://visitors.invalid";
  let count = 42;
  t.mock.method(getDb(), "execute", async (statement: string | { sql: string }) => {
    const sql = typeof statement === "string" ? statement : statement.sql;
    if (!/^\s*SELECT\b/i.test(sql)) {
      assert.match(sql, /visitorCount\s*=\s*visitorCount\s*\+\s*1/);
      count++;
    }
    return { rows: [{ visitorCount: count }] };
  });

  const post = (agent: string) => POST(new Request("https://bsmash.apoorvdarshan.com/api/visitors", {
    method: "POST",
    headers: { "user-agent": agent },
  }));
  for (const agent of [
    `${chrome} (compatible; meta-webindexer/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler))`,
    `${chrome} (compatible; Meta-WebIndexer/1.1)`,
    "facebookexternalhit/1.1",
    "Googlebot/2.1",
    "SiteOwnerVisitorCheck/1.0",
    "",
  ]) {
    assert.deepEqual(await (await post(agent)).json(), { count: 42 }, agent);
  }
  assert.deepEqual(await (await post(chrome)).json(), { count: 43 });
  assert.deepEqual(await (await post(safari)).json(), { count: 44 });
  assert.deepEqual(await (await GET()).json(), { count: 44 });
  assert.equal(count, 44);
});
