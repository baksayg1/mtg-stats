export const playerNames: Record<
  string,
  { rov: string; nick: string; truename: string }
> = {
  Ge: {
    rov: "Ge",
    nick: "Gergő",
    truename: "Baksay Gergely",
  },

  DT: {
    rov: "DT",
    nick: "Dani",
    truename: "Tóth Dániel",
  },

  BB: {
    rov: "BB",
    nick: "Balázs",
    truename: "Bíró Balázs",
  },

  
};

export function getPlayerName(rov: string) {
  const p = playerNames[rov];

  if (!p) {
    return rov;
  }

  return `${p.rov} – ${p.nick}`;
}