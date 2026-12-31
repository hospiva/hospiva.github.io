interface Question {
  question: string;
  /** The label stands on the button, the sentence goes into the message. */
  answers: readonly { label: string; sentence: string }[];
}

/** The chosen answers by position, null while nothing is chosen. */
export interface HelperChoices {
  who: number | null;
  wish: number | null;
}

function sentenceOf({ answers }: Question, choice: number | null): string | null {
  if (choice === null) return null;
  const answer = answers[choice];
  if (!answer) throw new Error(`There is no answer ${choice}`);
  return answer.sentence;
}

/** One message from two choices. The first sentence greets, so the general message takes its place when it is missing. */
export function composeMessage(
  choices: HelperChoices,
  copy: { who: Question; wish: Question },
  general: string,
): string {
  const wish = sentenceOf(copy.wish, choices.wish);
  const opening = sentenceOf(copy.who, choices.who) ?? general;
  return wish === null ? opening : `${opening} ${wish}`;
}

export const whatsappLink = (phone: string, text: string): string =>
  `https://wa.me/${phone.replaceAll(/\D/g, "")}?text=${encodeURIComponent(text)}`;
