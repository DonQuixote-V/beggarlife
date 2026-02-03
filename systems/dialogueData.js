export const NPC_DIALOGUES = {
  beg_money: {
    start: {
      text: "ยืนมองอะไรนักหนา ไม่มีงานทำหรือไง?",
      voice: "npc_hello.mp3",
      choices: [
        { text: "ขอเงินหน่อย", next: "ask_money" },
        { text: "ขอโทษที เดินผ่านเฉย ๆ", next: "end_ignore" }
      ]
    },

    ask_money: {
      text: "หึ…แต่งตัวสภาพนี้ คงไม่มีใครอยากจ้างสินะ",
      choices: [
        { text: "ผมเดือดร้อนจริง ๆ", next: "pity" },
        { text: "แค่ขอเศษเงิน", next: "annoyed" },
        { text: "ไม่เป็นไร ขอตัว", next: "end_ignore" }
      ]
    },

    pity: {
      text: "เดือดร้อนเหรอ? คนอย่างนายก็เดือดร้อนทุกวันแหละมั้ง",
      choices: [
        { text: "ขอแค่นิดเดียวก็พอ", next: "give_money" },
        { text: "ช่างมันเถอะ", next: "end_insult" }
      ]
    },

    annoyed: {
      text: "เศษเงินก็เงินนะ แต่ฉันก็ไม่ได้เป็นมูลนิธิช่วยคนตกอับ",
      choices: [
        { text: "ผมจะจำไว้", next: "give_money_small" },
        { text: "งั้นไม่รบกวน", next: "end_insult" }
      ]
    },

    give_money: {
      text: "เอ้า…ถือว่าโชคดีของนายละกัน อย่าเอาไปทำเรื่องโง่ ๆ ล่ะ",
      reward: { money: [15, 30] }, // ให้มากหน่อยเพราะเวทนา
      next: "end"
    },

    give_money_small: {
      text: "นี่…มีแค่นี้แหละ อย่ามองเหมือนไม่พอสิ",
      reward: { money: [5, 10] }, // ให้น้อยแบบขอไปที
      next: "end"
    },

    end_insult: {
      text: "ไปหาทางเอาตัวรอดเองเถอะ โลกมันไม่ใจดีกับทุกคนหรอก",
      end: true
    },

    end_ignore: {
      text: "ก็คิดว่าอย่างนั้นแหละ เสียเวลาคุยจริง ๆ",
      end: true
    },

    end: {
      text: "เอาเงินไปแล้วก็หายไปซะ อย่าให้ต้องเจอกันบ่อย",
      end: true
    }
  }
};
