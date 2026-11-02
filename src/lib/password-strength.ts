export type PasswordScore = 0 | 1 | 2 | 3 | 4;

export interface PasswordStrength {
  score: PasswordScore;
  label: string;
  suggestions: string[];
}

const COMMON_PASSWORDS = new Set([
  "password",
  "12345678",
  "123456789",
  "qwerty123",
  "11111111",
  "qwertyui",
  "admin123",
  "qwerty12",
  "iloveyou",
]);

const LABELS = [
  "Very weak",
  "Weak",
  "Fair",
  "Good",
  "Strong",
];

const SUGGESTIONS = {
  SHORT: "Use at least 8 characters",
  NO_MIXED_CASE: "Add uppercase and lowercase letters",
  NO_DIGIT: "Add a number",
  NO_SYMBOL: "Add a special character",
  COMMON: "This password is too common",
  USER_INPUT: "Do not use your name or email in the password",
} as const;

/**
 * Оцінює надійність пароля за правилами безпеки та повертає оцінку з порадами.
 */
export function evaluatePasswordStrength(password: string, userInputs: string[] = []): PasswordStrength {
  const lowerPassword = password.toLowerCase();
  
  const rules = {
    hasLength8: password.length >= 8,
    hasLength12: password.length >= 12,
    // \p{…} замість [a-zA-Z]: кирилиця — теж літери з регістром, а не спецсимволи.
    hasMixedCase: /\p{Ll}/u.test(password) && /\p{Lu}/u.test(password),
    hasDigit: /\d/.test(password),
    hasSymbol: /[^\p{L}\p{N}]/u.test(password),
    isCommon: COMMON_PASSWORDS.has(lowerPassword),
    containsUserInput: userInputs.some(
      (input) => input.length >= 3 && lowerPassword.includes(input.toLowerCase())
    ),
  };

  let points = 0;
  if (rules.hasLength8) points += 1;
  if (rules.hasLength12) points += 1;
  if (rules.hasMixedCase) points += 1;
  if (rules.hasDigit) points += 1;
  if (rules.hasSymbol) points += 1;

  let score = Math.min(4, points);

  // Критичні вразливості різко знижують надійність пароля, ігноруючи решту балів
  if (rules.isCommon) {
    score = 0;
  } else if (!rules.hasLength8 || rules.containsUserInput) {
    score = Math.min(score, 1);
  }

  const suggestions: string[] = [];
  
  if (!rules.hasLength8) suggestions.push(SUGGESTIONS.SHORT);
  if (!rules.hasMixedCase) suggestions.push(SUGGESTIONS.NO_MIXED_CASE);
  if (!rules.hasDigit) suggestions.push(SUGGESTIONS.NO_DIGIT);
  if (!rules.hasSymbol) suggestions.push(SUGGESTIONS.NO_SYMBOL);
  if (rules.isCommon) suggestions.push(SUGGESTIONS.COMMON);
  if (rules.containsUserInput) suggestions.push(SUGGESTIONS.USER_INPUT);

  return {
    score: score as PasswordScore,
    label: LABELS[score],
    suggestions,
  };
}

export interface PasswordMeterView {
  score: PasswordScore;
  label: string;
  /** Ширина смуги індикатора, 20–100 %. */
  percent: number;
  /** Перша порада або null, якщо пароль уже надійний. */
  hint: string | null;
}

/** Стан індикатора під полем пароля; null, поки поле порожнє. */
export function passwordMeterView(password: string, userInputs: string[] = []): PasswordMeterView | null {
  if (password === "") {
    return null;
  }
  const { score, label, suggestions } = evaluatePasswordStrength(password, userInputs);
  return { score, label, percent: (score + 1) * 20, hint: suggestions[0] ?? null };
}
