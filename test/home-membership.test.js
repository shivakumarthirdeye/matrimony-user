import assert from "node:assert/strict";
import test from "node:test";
import { buildMembershipSummary } from "../src/features/home/membershipSummary.js";

test("home membership summary shows free plan copy for no active membership", () => {
  const summary = buildMembershipSummary(null, { profileUnlocksRemaining: 0 });

  assert.equal(summary.plan, "Free Plan");
  assert.equal(summary.cta, "Upgrade Plan");
  assert.equal(summary.unlocksLabel, "You don't have any profile unlocks");
});

test("home membership summary treats wrapped null active membership as free", () => {
  const summary = buildMembershipSummary(
    { success: true, data: null, message: "Active membership fetched successfully" },
    { profileUnlocksRemaining: 0 },
  );

  assert.equal(summary.plan, "Free Plan");
  assert.equal(summary.cta, "Upgrade Plan");
  assert.equal(summary.unlocksLabel, "You don't have any profile unlocks");
});

test("home membership summary treats explicit free membership records as free", () => {
  const summary = buildMembershipSummary(
    { _id: "membership-free", planSnapshot: { planName: "Free Plan", price: 0, accessLimit: 0 } },
    { profileUnlocksRemaining: 0 },
  );

  assert.equal(summary.plan, "Free Plan");
  assert.equal(summary.cta, "Upgrade Plan");
  assert.equal(summary.unlocksLabel, "You don't have any profile unlocks");
});

test("home membership summary keeps paid plan copy and remaining unlock count", () => {
  const summary = buildMembershipSummary(
    { _id: "membership-1", planSnapshot: { planName: "Gold" } },
    { profileUnlocksRemaining: 3 },
  );

  assert.equal(summary.plan, "Gold");
  assert.equal(summary.cta, "View membership");
  assert.equal(summary.unlocksLabel, "3 profile unlocks remaining");
});
