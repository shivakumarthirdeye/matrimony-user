import assert from "node:assert/strict";
import test from "node:test";
import { getVerificationPromptStatus } from "../src/features/verification/verificationPrompt.js";

const futureDate = () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

const profileWithPhotoVerification = ({ photoVerified, aadhaarVerified = false }) => ({
  profile: {
    photos: [{ isProfilePhoto: true, publicId: "current-photo" }],
    profilePictureVerification: {
      isVerified: photoVerified,
      profilePicturePublicId: photoVerified ? "current-photo" : "",
    },
    aadhaarVerification: {
      status: aadhaarVerified ? "VERIFIED" : "PENDING",
    },
  },
});

const membership = (planName, price) => ({
  status: "ACTIVE",
  endDate: futureDate(),
  planSnapshot: { planName, price },
});

test("verification prompt shows for paid members without verified profile photo", () => {
  const status = getVerificationPromptStatus(
    profileWithPhotoVerification({ photoVerified: false, aadhaarVerified: true }),
    membership("Gold", 999),
  );

  assert.equal(status.shouldShow, true);
});

test("verification prompt shows when Aadhaar is pending even if photo is verified", () => {
  const status = getVerificationPromptStatus(
    profileWithPhotoVerification({ photoVerified: true, aadhaarVerified: false }),
    membership("Gold", 999),
  );

  assert.equal(status.shouldShow, true);
});

test("verification prompt does not show when photo and Aadhaar are verified", () => {
  const status = getVerificationPromptStatus(
    profileWithPhotoVerification({ photoVerified: true, aadhaarVerified: true }),
    membership("Gold", 999),
  );

  assert.equal(status.shouldShow, false);
});

test("verification prompt does not show for free membership plans", () => {
  const status = getVerificationPromptStatus(
    profileWithPhotoVerification({ photoVerified: false }),
    membership("Free Plan", 0),
  );

  assert.equal(status.shouldShow, false);
});
