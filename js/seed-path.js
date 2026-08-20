/**
 * COLDCARD seed-generation path, pinned to the commits COLDCARD linked
 * when answering Juan Galt’s request for a page that teaches the RNG
 * logic and points a reader (or an agent) at the source.
 *
 * This is a reading of public firmware, not a Coinkite product page
 * and not a claim that hardware matches the clone.
 */

export const FIRMWARE = {
  owner: "Coldcard",
  repo: "firmware",
  commit: "e33ef9228b023a1df43eb4b41bff768234b08e65",
  versions: "5.6.1 (Mk4/Mk5) · 1.5.1Q (Q)"
};

export const LIBNGU = {
  owner: "switck",
  repo: "libngu",
  commit: "4d9af8424ac9183cb3cbb546978c4d05190231e9"
};

export const TWEETS = {
  idea: {
    id: "2090467330459332934",
    author: "JuanSGalt",
    name: "Juan Galt",
    url: "https://x.com/JuanSGalt/status/2090467330459332934",
    date: "2026-08-20",
    text: "Cool. I don't know how it can be done. But would love to see a link or page that showed the RNG and seed generation code logic. A page that on the one hand might teach users to try and follow the logic. But on the other hand, that has all the key links to the source code, for them to point their clankers at. Given that keypair generation is the most critical part of the software of a wallet, trust will need to be rebuilt across the industry now. And I suspect there is deep hunger for understanding how the sausage is made."
  },
  how: {
    id: "2090482288765157596",
    author: "COLDCARDwallet",
    name: "COLDCARD",
    url: "https://x.com/COLDCARDwallet/status/2090482288765157596",
    date: "2026-08-20",
    text: "COLDCARD’s seed path is layered and inspectable. At boot, firmware reads 32 bytes from SE1 and eight from SE2, hashes them, and reseeds libngu. For each seed the user must add one independent source: 65 timed key presses, 50 dice rolls, or 128 coin flips. Dice Rolls Only excludes all hardware sources."
  },
  release: {
    id: "2090459345301488071",
    author: "COLDCARDwallet",
    name: "COLDCARD",
    url: "https://x.com/COLDCARDwallet/status/2090459345301488071",
    date: "2026-08-20",
    blog: "https://blog.coinkite.com/coldcard-security-update-5.6.1-1.5.1q/"
  }
};

export const MIX = {
  domain: "CC\\x01S",
  domainBytes: "b'CC\\x01S'",
  hash: "sha256d",
  formula: "DOMAIN_SEED + purpose + method + base_seed + extra_entropy",
  purposes: [
    { id: "M", label: "master wallet" },
    { id: "T", label: "ephemeral" },
    { id: "C", label: "CCC" }
  ],
  methods: [
    { id: "M", label: "mash keys" },
    { id: "D", label: "dice" },
    { id: "C", label: "coin" }
  ]
};

export const HUMAN = {
  mash: { presses: 65, credit: "timing gaps only; first press is the reference; 2 bits credited per later gap; key choice is mixed but not counted" },
  dice: { rolls: 50, sides: 6 },
  coin: { flips: 128 }
};

export const DICE_ONLY = {
  words12: 50,
  words24: 99,
  hardware: false
};

export const BOOT = {
  se1: 32,
  se2: 8,
  hash: "sha256d"
};

export const DRBG = {
  name: "SHA-256 Hash_DRBG",
  entropyWords: 32,
  entropyBytes: 128,
  xor: "fresh STM32 TRNG word per 4-byte block",
  failClosed: ["repeated", "zero", "seed-error", "stalled"]
};

const FW = (path, start, end) => ({
  owner: FIRMWARE.owner,
  repo: FIRMWARE.repo,
  commit: FIRMWARE.commit,
  path,
  lines: [start, end]
});

const NG = (path, start, end) => ({
  owner: LIBNGU.owner,
  repo: LIBNGU.repo,
  commit: LIBNGU.commit,
  path,
  lines: [start, end]
});

/** Sources COLDCARD linked in the how-it-works tweet, in tweet order. */
export const TWEET_SOURCES = [
  FW("shared/mk4.py", 39, 50),
  NG("ngu/random.c", 14, 93),
  FW("stm32/COLDCARD_MK4/rng.c", 105, 160),
  FW("shared/seed.py", 646, 659),
  FW("shared/seed.py", 39, 82),
  FW("shared/seed.py", 792, 837),
  FW("shared/seed.py", 887, 934),
  FW("shared/stash.py", 110, 132),
  FW("shared/seed.py", 435, 545)
];

export const STEPS = [
  {
    id: "boot",
    kicker: "Once per boot",
    title: "Secure elements reseed libngu",
    role: "entropy",
    bricks: [
      { label: "SE1", meta: "32 bytes" },
      { label: "SE2", meta: "8 bytes" },
      { label: "sha256d", meta: "concat" },
      { label: "reseed", meta: "libngu" }
    ],
    body: "Firmware reads 32 bytes from SE1 and eight from SE2, double-SHA-256 hashes them, and calls ngu.random.reseed. That is the boot mix, before any seed is requested.",
    snippet: "a = callgate.read_rng(1)  # SE1\nb = callgate.read_rng(2)  # SE2\nn = ngu.hash.sha256d(a+b)\nngu.random.reseed(n)",
    source: TWEET_SOURCES[0]
  },
  {
    id: "drbg",
    kicker: "Generator",
    title: "Hash_DRBG, then XOR with fresh TRNG",
    role: "crypto",
    bricks: [
      { label: "STM32 TRNG", meta: "128 bytes" },
      { label: "Hash_DRBG", meta: "SHA-256" },
      { label: "XOR", meta: "fresh words" }
    ],
    body: "libngu seeds Cifra’s SHA-256 Hash_DRBG with 32 TRNG words (128 bytes), using domain “libngu.random”. Each generated block is XORed with a fresh, checked STM32 TRNG word. Repeated or zero chip output is rejected.",
    snippet: "cf_hash_drbg_sha256_gen(&drbg, dest, count);\nwhile(count) {\n  uint32_t chip = checked_chip_trng();\n  dest[i] ^= ((uint8_t *)&chip)[i];\n}",
    source: TWEET_SOURCES[1]
  },
  {
    id: "fault",
    kicker: "Fail closed",
    title: "Suspect TRNG words are not returned",
    role: "entropy",
    bricks: [
      { label: "repeat", meta: "reject" },
      { label: "zero", meta: "reject" },
      { label: "SEIS", meta: "seed error" },
      { label: "stall", meta: "timeout" }
    ],
    body: "Mk4 rng.c retries a handful of times, recovers from seed-error flags, and then raises rather than returning leftover or silent-failure bytes. COLDCARD’s point: a dead or stuck generator is an error, not a weaker random number.",
    snippet: "if(next == last) {\n  mp_raise_OSError(MP_EEXIST);\n}\n// Persistent hardware failure: never return suspect randomness.\nmp_raise_OSError(MP_EFAULT);",
    source: TWEET_SOURCES[2]
  },
  {
    id: "device",
    kicker: "Each new seed",
    title: "Independent device entropy, hashed",
    role: "entropy",
    bricks: [
      { label: "DRBG", meta: "32 bytes" },
      { label: "SE1", meta: "32 bytes" },
      { label: "SE2", meta: "8 bytes" },
      { label: "sha256d", meta: "72 → 32" }
    ],
    body: "For a seed, generate_seed() asks the generator for 32 bytes, independently reads SE1 and SE2 again, concatenates the three, and double-SHA-256 hashes. A TRNG-looking buffer of too few distinct bytes is asserted away.",
    snippet: "seed = ngu.random.bytes(32)\na = callgate.read_rng(1)\nb = callgate.read_rng(2)\nreturn ngu.hash.sha256d(seed + a + b)",
    source: TWEET_SOURCES[3]
  },
  {
    id: "human",
    kicker: "Required",
    title: "One independent human source",
    role: "keys",
    bricks: [
      { label: "Mash", meta: "65 presses" },
      { label: "Dice", meta: "50 rolls" },
      { label: "Coin", meta: "128 flips" }
    ],
    body: "Firmware 5.6.1 / 1.5.1Q will not mint a new master seed from hardware alone. Pick mash (timing between 65 key presses), a physical D6 at least 50 times, or 128 physical coin flips. Mash credits timing, not which key. Dice and coin reject lopsided distributions.",
    snippet: "MIN_MASH_PRESSES = const(65)\nMIN_DICE_ROLLS = const(50)\nMIN_COIN_FLIPS = const(128)\nDOMAIN_SEED = b'CC\\x01S'",
    source: TWEET_SOURCES[4]
  },
  {
    id: "mix",
    kicker: "Domain separated",
    title: "Purpose tag + method + both entropies",
    role: "crypto",
    bricks: [
      { label: "CC\\x01S", meta: "domain" },
      { label: "purpose", meta: "M / T / C" },
      { label: "method", meta: "M / D / C" },
      { label: "sha256d", meta: "mix" }
    ],
    body: "The mix is DOMAIN_SEED + purpose + method + device entropy + human entropy, then sha256d. Same dice string used as a master seed versus an ephemeral seed does not collide. That is the “versioned domain separator” in the tweet.",
    snippet: "mix = DOMAIN_SEED + purpose + method + base_seed + extra_entropy\nreturn ngu.hash.sha256d(mix)",
    source: TWEET_SOURCES[5]
  },
  {
    id: "words",
    kicker: "On device",
    title: "BIP-39 words, quiz, then stash",
    role: "keys",
    bricks: [
      { label: "12 words", meta: "16 bytes" },
      { label: "24 words", meta: "32 bytes" },
      { label: "quiz", meta: "write-down" },
      { label: "stash", meta: "encoded" }
    ],
    body: "The mixed 32 bytes become 12 or 24 BIP-39 words (12 uses the first 16 bytes). The device forces a write-down quiz before encoding the secret into the 72-byte stash. Firmware also lists 18-word seeds; COLDCARD’s public write-up named 12 and 24.",
    snippet: "if nwords == 12:\n    seed = seed[0:16]\nwords = bip39.b2a_words(seed).split(' ')\nch = await word_quiz(words)",
    source: TWEET_SOURCES[6]
  },
  {
    id: "unlock",
    kicker: "When unlocked",
    title: "BIP-39 master secret → BIP-32 root",
    role: "keys",
    bricks: [
      { label: "words", meta: "stash" },
      { label: "passphrase", meta: "optional" },
      { label: "master_secret", meta: "PBKDF2" },
      { label: "HDNode", meta: "BIP-32" }
    ],
    body: "On unlock, SecretStash.decode maps packed words through bip39.master_secret (optional passphrase) and HDNode.from_master. The passphrase is a BIP-39 salt, not a fourth entropy source at generation time.",
    snippet: "words = bip39.b2a_words(seed_bits)\nms = bip39.master_secret(words, _bip39pw)\nhd.from_master(ms)",
    source: TWEET_SOURCES[7]
  },
  {
    id: "dice-only",
    kicker: "Separate path",
    title: "Dice Rolls Only — no hardware mix",
    role: "entropy",
    branch: true,
    bricks: [
      { label: "D6 only", meta: "no TRNG" },
      { label: "12 words", meta: "50 rolls" },
      { label: "24 words", meta: "99 rolls" }
    ],
    body: "This menu is deliberately not the default. It hashes only the dice, warns that the rolling hash is secret, and demands 50 rolls for 12 words or 99 for 24. It is how you opt out of SE1, SE2, and the STM32 TRNG entirely.",
    snippet: "These dice rolls will be the only source of randomness\nfor your seed. No hardware-generated randomness is mixed in.\n# 50 => 128bits, 99 => 256bits",
    source: TWEET_SOURCES[8]
  }
];

export function blobUrl(src) {
  if (!src) return "";
  const base = `https://github.com/${src.owner}/${src.repo}/blob/${src.commit}/${src.path}`;
  if (!src.lines) return base;
  return `${base}#L${src.lines[0]}-L${src.lines[1]}`;
}

export function rawUrl(src) {
  if (!src) return "";
  return `https://github.com/${src.owner}/${src.repo}/raw/${src.commit}/${src.path}`;
}

export function sourceKey(src) {
  return `${src.owner}/${src.repo}/${src.path}#L${src.lines?.[0]}-L${src.lines?.[1]}`;
}

export function tweetSourceUrls() {
  return TWEET_SOURCES.map(blobUrl);
}

export function agentPack() {
  const urls = tweetSourceUrls();
  return [
    `COLDCARD seed path at ${FIRMWARE.owner}/${FIRMWARE.repo}@${FIRMWARE.commit} and ${LIBNGU.owner}/${LIBNGU.repo}@${LIBNGU.commit}.`,
    `Firmware ${FIRMWARE.versions}.`,
    `Mix: ${MIX.formula} then ${MIX.hash}. Domain ${MIX.domainBytes}.`,
    `Human minima: ${HUMAN.mash.presses} mash presses, ${HUMAN.dice.rolls} dice, ${HUMAN.coin.flips} coin flips.`,
    `Dice-only (no hardware): ${DICE_ONLY.words12} rolls for 12 words, ${DICE_ONLY.words24} for 24.`,
    `Idea: ${TWEETS.idea.url}`,
    `How: ${TWEETS.how.url}`,
    "",
    "Sources:",
    ...urls.map((u) => `- ${u}`)
  ].join("\n");
}

export function stepById(id) {
  return STEPS.find((s) => s.id === id) || null;
}
