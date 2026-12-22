import type { Locale } from "@/lib/i18n"

/** The about page. There is no API behind it: this file is the content. */
export const ABOUT: Record<Locale, string[]> = {
  en: [
    "I'm Oleksandr, a software engineer from Odesa, Ukraine, now living in Chișinău, Moldova. For about seven years I built web frontends with React, Vue and TypeScript. Since mid-2026 I work across the stack at P2H, moving Ruby services to a single Java and Spring backend.",
    "I came to programming in 2019, after three years of selling container shipping from China to Ukraine.",
    "I like knowing how things work under the hood: how JavaScript engines optimize code, how React thinks, how to reason about complexity. I write about it in articles and on this blog, and I have a small YouTube course on frontend basics in Ukrainian.",
    "Outside work I study Japanese (around JLPT N4), watch anime and build small tools for myself: a Japanese dictionary with spaced repetition, and Windows widgets for WaniKani and Spotify.",
  ],
  uk: [
    "Привіт, я Олександр, розробник з Одеси, а зараз живу в Кишиневі. Років сім займався фронтендом на React, Vue і TypeScript, а з середини 2026-го працюю фулстеком у P2H: переносимо сервіси з Ruby на один бекенд на Java і Spring.",
    "У програмування прийшов у 2019-му, а до того три роки продавав контейнерні перевезення з Китаю в Україну.",
    "Люблю розбиратися, як усе працює під капотом: як JavaScript-рушії оптимізують код, як «думає» React, як тримати складність коду під контролем. Пишу про це статті й пости в цьому блозі, а ще маю невеликий курс на YouTube з основ фронтенду українською.",
    "У вільний час вчу японську (десь на рівні JLPT N4), дивлюся аніме й пишу дрібні інструменти для себе: японський словник з інтервальними повтореннями та віджети для Windows під WaniKani і Spotify.",
  ],
  ja: [
    "ウクライナのオデーサ出身のソフトウェアエンジニア、オレクサンドルです。現在はモルドバのキシナウに住んでいます。約 7 年間、React、Vue、TypeScript で Web フロントエンドを作ってきました。2026 年半ばからは P2H でフルスタックとして、Ruby のサービスを Java / Spring の単一バックエンドへ移行しています。",
    "プログラミングを始めたのは 2019 年。それまでの 3 年間は、中国からウクライナへのコンテナ輸送の営業をしていました。",
    "JavaScript エンジンのコード最適化、React の考え方、複雑さの捉え方など、仕組みの内側を知るのが好きです。記事やこのブログに書いているほか、ウクライナ語でフロントエンドの基礎を教える小さな YouTube 講座もあります。",
    "仕事以外では日本語を勉強し(JLPT N4 程度)、アニメを観て、自分用の小さなツールを作っています。間隔反復の日本語辞書や、WaniKani と Spotify の Windows ウィジェットなどです。",
  ],
}
