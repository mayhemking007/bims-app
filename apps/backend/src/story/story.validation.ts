export type CreateStoryCardInput = {
  content: string;
  order: number;
  choices: { text: string }[];
};

export type ValidatedCreateStory = {
  title: string;
  rawText: string | undefined;
  cards: CreateStoryCardInput[];
};

const MIN_CARDS = 1;
const MAX_CARDS = 5;
const MIN_CHOICES = 2;
const MAX_CHOICES = 3;
const PREVIEW_MAX_LEN = 160;

export function truncatePreview(text: string, maxLen = PREVIEW_MAX_LEN): string {
  const t = text.trim();
  if (t.length <= maxLen) return t;
  return `${t.slice(0, maxLen - 1)}…`;
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function isValidOrder(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && Number.isInteger(v);
}

export function validateCreateStoryBody(body: unknown):
  | { ok: true; value: ValidatedCreateStory }
  | { ok: false; message: string } {
  if (body === null || typeof body !== "object") {
    return { ok: false, message: "Request body must be a JSON object" };
  }

  const { title, rawText, cards } = body as Record<string, unknown>;

  if (!isNonEmptyString(title)) {
    return { ok: false, message: "title is required" };
  }

  if (rawText !== undefined && rawText !== null) {
    if (typeof rawText !== "string") {
      return { ok: false, message: "rawText must be a string when provided" };
    }
  }

  if (!Array.isArray(cards)) {
    return { ok: false, message: "cards must be an array" };
  }

  if (cards.length < MIN_CARDS || cards.length > MAX_CARDS) {
    return {
      ok: false,
      message: `cards must have between ${MIN_CARDS} and ${MAX_CARDS} items`,
    };
  }

  const parsedCards: CreateStoryCardInput[] = [];

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    if (card === null || typeof card !== "object") {
      return { ok: false, message: `cards[${i}] must be an object` };
    }
    const c = card as Record<string, unknown>;

    if (!isNonEmptyString(c.content)) {
      return { ok: false, message: `cards[${i}].content is required` };
    }

    if (!isValidOrder(c.order)) {
      return { ok: false, message: `cards[${i}].order must be an integer` };
    }

    if (!Array.isArray(c.choices)) {
      return { ok: false, message: `cards[${i}].choices must be an array` };
    }

    if (c.choices.length < MIN_CHOICES || c.choices.length > MAX_CHOICES) {
      return {
        ok: false,
        message: `cards[${i}] must have between ${MIN_CHOICES} and ${MAX_CHOICES} choices`,
      };
    }

    const choiceTexts: { text: string }[] = [];
    for (let j = 0; j < c.choices.length; j++) {
      const ch = c.choices[j];
      if (ch === null || typeof ch !== "object") {
        return { ok: false, message: `cards[${i}].choices[${j}] must be an object` };
      }
      const t = (ch as Record<string, unknown>).text;
      if (!isNonEmptyString(t)) {
        return { ok: false, message: `cards[${i}].choices[${j}].text is required` };
      }
      choiceTexts.push({ text: t.trim() });
    }

    parsedCards.push({
      content: (c.content as string).trim(),
      order: c.order,
      choices: choiceTexts,
    });
  }

  parsedCards.sort((a, b) => a.order - b.order);
  const orders = parsedCards.map((c) => c.order);
  if (new Set(orders).size !== orders.length) {
    return { ok: false, message: "card order values must be unique" };
  }

  const value: ValidatedCreateStory = {
    title: title.trim(),
    rawText:
      rawText === undefined || rawText === null
        ? undefined
        : typeof rawText === "string"
          ? rawText.trim() || undefined
          : undefined,
    cards: parsedCards,
  };

  return { ok: true, value };
}
