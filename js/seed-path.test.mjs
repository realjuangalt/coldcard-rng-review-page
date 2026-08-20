import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOOT,
  DICE_ONLY,
  DRBG,
  FIRMWARE,
  HUMAN,
  LIBNGU,
  MIX,
  STEPS,
  TWEET_SOURCES,
  TWEETS,
  agentPack,
  blobUrl,
  stepById,
  tweetSourceUrls
} from "./seed-path.js";

const COLDCARD_LINKS = [
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/mk4.py#L39-L50",
  "https://github.com/switck/libngu/blob/4d9af8424ac9183cb3cbb546978c4d05190231e9/ngu/random.c#L14-L93",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/stm32/COLDCARD_MK4/rng.c#L105-L160",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/seed.py#L646-L659",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/seed.py#L39-L82",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/seed.py#L792-L837",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/seed.py#L887-L934",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/stash.py#L110-L132",
  "https://github.com/Coldcard/firmware/blob/e33ef9228b023a1df43eb4b41bff768234b08e65/shared/seed.py#L435-L545"
];

test("tweet source URLs match COLDCARD’s how-it-works post, in order", () => {
  assert.deepEqual(tweetSourceUrls(), COLDCARD_LINKS);
  assert.equal(TWEET_SOURCES.length, 9);
});

test("pinned commits are the ones from the tweet", () => {
  assert.equal(FIRMWARE.commit, "e33ef9228b023a1df43eb4b41bff768234b08e65");
  assert.equal(LIBNGU.commit, "4d9af8424ac9183cb3cbb546978c4d05190231e9");
});

test("mix formula is domain + purpose + method + device + human, then sha256d", () => {
  assert.equal(MIX.formula, "DOMAIN_SEED + purpose + method + base_seed + extra_entropy");
  assert.equal(MIX.hash, "sha256d");
  assert.equal(MIX.domainBytes, "b'CC\\x01S'");
  const mix = stepById("mix");
  assert.match(mix.snippet, /DOMAIN_SEED \+ purpose \+ method \+ base_seed \+ extra_entropy/);
});

test("human minima match seed.py constants COLDCARD linked", () => {
  assert.equal(HUMAN.mash.presses, 65);
  assert.equal(HUMAN.dice.rolls, 50);
  assert.equal(HUMAN.coin.flips, 128);
});

test("dice-only excludes hardware and uses 50 / 99 rolls", () => {
  assert.equal(DICE_ONLY.hardware, false);
  assert.equal(DICE_ONLY.words12, 50);
  assert.equal(DICE_ONLY.words24, 99);
  assert.equal(stepById("dice-only").branch, true);
});

test("boot mix is 32 + 8 bytes then sha256d", () => {
  assert.equal(BOOT.se1, 32);
  assert.equal(BOOT.se2, 8);
  assert.equal(BOOT.hash, "sha256d");
});

test("Hash_DRBG starts with 128 bytes of STM32 TRNG", () => {
  assert.equal(DRBG.entropyWords * 4, DRBG.entropyBytes);
  assert.equal(DRBG.entropyBytes, 128);
  assert.ok(DRBG.failClosed.includes("zero"));
  assert.ok(DRBG.failClosed.includes("stalled"));
});

test("steps cover Juan’s ask: teach the path and link every tweeted file", () => {
  const ids = STEPS.map((s) => s.id);
  assert.deepEqual(ids, [
    "boot",
    "drbg",
    "fault",
    "device",
    "human",
    "mix",
    "words",
    "unlock",
    "dice-only"
  ]);
  for (const step of STEPS) {
    assert.ok(step.source, step.id);
    assert.match(blobUrl(step.source), /^https:\/\/github\.com\//);
    assert.ok(COLDCARD_LINKS.includes(blobUrl(step.source)), step.id);
  }
});

test("tweet credits are the two posts this page is built from", () => {
  assert.equal(TWEETS.idea.url, "https://x.com/JuanSGalt/status/2090467330459332934");
  assert.equal(TWEETS.how.url, "https://x.com/COLDCARDwallet/status/2090482288765157596");
  assert.match(TWEETS.idea.text, /clankers/);
  assert.match(TWEETS.how.text, /seed path is layered and inspectable/);
});

test("agent pack is pasteable and names both tweets plus every blob URL", () => {
  const pack = agentPack();
  assert.match(pack, /clankers|JuanSGalt|idea/i);
  assert.ok(pack.includes(TWEETS.idea.url));
  assert.ok(pack.includes(TWEETS.how.url));
  for (const url of COLDCARD_LINKS) {
    assert.ok(pack.includes(url), url);
  }
});
