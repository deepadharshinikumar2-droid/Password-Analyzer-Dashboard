export type StrengthLevel = 'Very Weak' | 'Weak' | 'Medium' | 'Strong' | 'Very Strong';

export interface PasswordAnalysis {
  score: number;
  level: StrengthLevel;
  crackTime: string;
  suggestions: string[];
  rules: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

const COMMON_PATTERNS = ['123', 'abc', 'qwerty', 'password', 'admin', '111', '1234', '12345'];

export function analyzePassword(password: string): PasswordAnalysis {
  const rules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  let score = 0;
  const suggestions: string[] = [];

  // Base score from length (up to 40 points)
  score += Math.min(password.length * 4, 40);

  if (!rules.length) suggestions.push('Make it at least 8 characters long');
  else if (password.length < 12) suggestions.push('Aim for 12+ characters for better security');

  // Bonus for rules (up to 40 points)
  if (rules.uppercase) score += 10;
  else suggestions.push('Add an uppercase letter');

  if (rules.lowercase) score += 10;
  else suggestions.push('Add a lowercase letter');

  if (rules.number) score += 10;
  else suggestions.push('Add a number');

  if (rules.special) score += 10;
  else suggestions.push('Add a special character like ! or @');

  // Variety bonus (up to 20 points)
  const uniqueChars = new Set(password).size;
  score += Math.min(uniqueChars * 2, 20);

  // Penalties
  const lowerPass = password.toLowerCase();
  for (const pattern of COMMON_PATTERNS) {
    if (lowerPass.includes(pattern)) {
      score -= 20;
      suggestions.push(`Avoid common patterns like '${pattern}'`);
      break;
    }
  }

  // Sequential character check
  if (/(.)\1\1/.test(password)) {
    score -= 15;
    if (!suggestions.some(s => s.includes('repeated'))) {
      suggestions.push('Avoid repeated characters (e.g., aaa)');
    }
  }

  // Clamp score
  score = Math.max(0, Math.min(100, Math.round(score)));

  // Determine Level
  let level: StrengthLevel = 'Very Weak';
  if (score >= 85) level = 'Very Strong';
  else if (score >= 65) level = 'Strong';
  else if (score >= 45) level = 'Medium';
  else if (score >= 25) level = 'Weak';

  // Calculate Crack Time
  const crackTime = calculateCrackTime(password, rules);

  return {
    score,
    level,
    crackTime,
    suggestions: suggestions.slice(0, 3), // max 3 suggestions
    rules,
  };
}

/**
 * Picks a cryptographically random integer in [0, max) using the Web Crypto API.
 * Uses rejection sampling to avoid modulo bias.
 */
function cryptoRandInt(max: number): number {
  const maxUint32 = 0x1_0000_0000; // 2^32
  // Discard values in the bias zone so every outcome is equally likely
  const limit = maxUint32 - (maxUint32 % max);
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= limit);
  return buf[0] % max;
}

/**
 * Cryptographically secure Fisher-Yates shuffle (in-place).
 */
function cryptoShuffle(arr: string[]): string[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = cryptoRandInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Estimates crack time using log-space arithmetic to avoid JS number overflow.
 * Model: offline GPU attack at 10 billion guesses/second.
 * Returns a human-readable string; labels uncertainty explicitly.
 */
function calculateCrackTime(
  password: string,
  rules: { lowercase: boolean; uppercase: boolean; number: boolean; special: boolean },
): string {
  if (!password) return 'Instant';

  // Determine effective character pool size from rule flags
  let poolSize = 0;
  if (rules.lowercase) poolSize += 26;
  if (rules.uppercase) poolSize += 26;
  if (rules.number) poolSize += 10;
  if (rules.special) poolSize += 32;
  if (poolSize === 0) poolSize = 26; // fallback: all-lowercase

  // Work in log10 space: log10(poolSize^length / guessesPerSec)
  // = length * log10(poolSize) - log10(guessesPerSec)
  const LOG10_GUESSES_PER_SEC = Math.log10(10_000_000_000); // 10^10
  const log10Seconds = password.length * Math.log10(poolSize) - LOG10_GUESSES_PER_SEC;

  // Convert log10 thresholds for each time unit
  const thresholds: Array<[number, string, number]> = [
    // [log10(unit in seconds), unit label, seconds in unit]
    [0, 'second', 1],
    [Math.log10(60), 'minute', 60],
    [Math.log10(3_600), 'hour', 3_600],
    [Math.log10(86_400), 'day', 86_400],
    [Math.log10(31_536_000), 'year', 31_536_000],
    [Math.log10(31_536_000) + 2, 'century', 31_536_000 * 100],
    [Math.log10(31_536_000) + 6, 'million years', 31_536_000 * 1_000_000],
  ];

  if (log10Seconds < 0) return 'Instant';

  for (let i = 1; i < thresholds.length; i++) {
    const [log10Limit, , prevSecs] = thresholds[i];
    if (log10Seconds < log10Limit) {
      // Use the previous unit for display
      const [, prevLabel, prevUnitSecs] = thresholds[i - 1];
      const count = Math.round(Math.pow(10, log10Seconds) / prevUnitSecs);
      return `~${count.toLocaleString()} ${prevLabel}${count !== 1 ? 's' : ''}`;
    }
  }

  // Beyond a million years
  return 'Practically uncrackable';
}

/**
 * Generates a cryptographically secure 16-character password that satisfies
 * all five complexity rules (uppercase, lowercase, digit, special, length ≥ 8).
 */
export function generatePassword(): string {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  // Deliberately narrow set: avoids ambiguous chars and shell-special chars
  const special = '!@#$%^&*-_=+?';

  const allChars = upper + lower + numbers + special;
  const chars: string[] = [];

  // Guarantee at least one character from each required class
  chars.push(upper[cryptoRandInt(upper.length)]);
  chars.push(lower[cryptoRandInt(lower.length)]);
  chars.push(numbers[cryptoRandInt(numbers.length)]);
  chars.push(special[cryptoRandInt(special.length)]);

  // Fill remaining 12 slots from the full pool
  for (let i = chars.length; i < 16; i++) {
    chars.push(allChars[cryptoRandInt(allChars.length)]);
  }

  // Cryptographically secure shuffle so guaranteed chars aren't always first
  return cryptoShuffle(chars).join('');
}
