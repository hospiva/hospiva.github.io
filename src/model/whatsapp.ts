export interface Question {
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

export interface HelperCopy {
  who: Question;
  wish: Question;
  opening: string;
}

/** One message from two choices. The first sentence greets, so a wish alone gets an opening of its own. */
export function composeMessage(choices: HelperChoices, copy: HelperCopy, general: string): string {
  const wish = sentenceOf(copy.wish, choices.wish);
  const who = sentenceOf(copy.who, choices.who);
  return wish === null ? (who ?? general) : `${who ?? copy.opening} ${wish}`;
}

export const whatsappLink = (phone: string, text: string): string =>
  `https://wa.me/${phone.replaceAll(/\D/g, "")}?text=${encodeURIComponent(text)}`;
