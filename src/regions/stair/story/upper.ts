/** The third chapter, "It was not raining": words of the Haggle (Seventh). Plain lines, as in the other files of this folder; `*` told, `~x` a face. For now only what the first boat needs. */
export interface Seller { /** what one hears across the water, to whoever owes it to them */ calls: string; /** when the basket has come down with them */ takes: string[]; /** when one steps aboard */ aboard: string[] }
export const HAGGLE = {
  sellers: [
    { calls: "You with the cord! One! You've got it on your head!", takes: ['~j She paid! ~n She paid. ~d Now what do I shout?'], aboard: ["~n It suits her. I'd never have told her that. ~D It's for the birds now. He sold me one that talks.", '*~n "How much?" says the bird.'] },
  ] as Seller[],
  /** It has come down with somebody it is not for. By turns. */
  look: '*~n They take it out, and look at it on both sides. Then they put it back.', wrong: ["~d It's not for me. ~n Nobody owes me anything. I'd have remembered.", "~n Lovely. ~d No. It's lying in the wrong place.", '~q For me? What have I done? ~s Send it back.'],
  use: { /* TODO-WORDS */ take: 'Put the coin in the basket' },
  help: { /* TODO-WORDS */ turn: (left: string, right: string, use: string) => `${left} and ${right}: turn the pole. ${use}: let it down.`, /* TODO-WORDS */ pull: (key: string) => `Hold ${key}: pull. Let go, reach out, and pull again.` },
};
