import { roleLabel } from "@/lib/formatEvent";

export const ROLES = ["wolf","seer","witch","hunter","guard","villager"];
export const ROLE_NAMES = ["WEREWOLF","SEER","WITCH","HUNTER","GUARD","VILLAGER"];
export const ROLE_GUIDE = [
  "夜里与队友私聊并投票击杀，白天可自爆。消灭全部平民或全部神职即可获胜。",
  "每晚查验一名其他玩家，获知对方属于好人还是狼人。",
  "解药和毒药各一瓶，每晚最多用一瓶。只有第一夜能自救。",
  "被狼击杀或遭放逐时可开枪带走一人，被毒杀时无法开枪。",
  "每晚守护一人，不能连续两晚守同一人。同守同救时目标仍会出局。",
  "观察发言和投票，和神职一起放逐全部狼人。"
];

export function Portrait({ seat }: { seat: number }) {
  const i = seat - 1;
  return <span className="portrait" aria-hidden style={{backgroundPosition: (i % 4) * 100/3 + "% " + Math.floor(i/4) * 50 + "%"}} />;
}

export function RoleArt({role}:{role:string}) {
  const i = ROLES.indexOf(role);
  return <span className="role-art" role="img" aria-label={roleLabel(role)}
    style={{backgroundPosition: (i%3)*50 + "% " + Math.floor(i/3)*100 + "%"}} />;
}

export function WolfMark() {
  return <svg width="42" height="38" viewBox="0 0 68 60" fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d="M0 0L22 10 33 7 46 10 68 0 59 22 66 21 53 39 57 39 34 60 11 39 15 39 2 21 9 22ZM10 9L20 16 13 20ZM58 9L48 16 55 20ZM13 23L29 29 30 36 20 32ZM55 23L39 29 38 36 48 32ZM26 44L42 44 34 52Z"/>
  </svg>;
}

export function Wordmark() {
  return <svg className="wordmark" viewBox="0 0 564 148" role="img" aria-label="MASK / LIE">
    <g transform="translate(26 21) skewX(-10)" stroke="#0b090b" strokeWidth="13" strokeLinejoin="miter" paintOrder="stroke" fill="#fff8e5" fillRule="evenodd">
      <path d="M0 110V0L32 2 45 52 63 0 92 3 90 107 64 109 66 54 49 110 35 109 24 55 25 112Z"/>
      <path d="M92 109L116 0 155 -3 172 108 144 109 142 87 123 87 119 109ZM126 66H141L136 22Z"/>
      <path d="M175 104L175 77 220 85 220 70 177 54 179 10 194 0 248 3 246 31 207 25 207 37 249 53 247 99 234 112Z"/>
      <path d="M252 109L254 -3 284 0 281 46 307 0 340 -4 304 52 327 108 296 109 281 65 280 110Z"/>
      <path d="M381 3L412 0 409 83 440 82 438 109 378 111Z"/>
      <path d="M444 107L446 -2 475 0 472 110Z"/>
      <path d="M480 110V2L543 0 541 26 508 27 508 42 538 40 538 65 508 66V83L543 80 542 107Z"/>
      <path d="M307 125L363 -15 396 -20 331 119Z" fill="#ec001f" strokeWidth="9"/>
    </g>
  </svg>;
}

const paths = {
  play:"M6 3l14 9-14 9Z", user:"M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4 21v-3c0-5 16-5 16 0v3",
  key:"M14 14l-2 2H9v3H6v2H3v-5l7-7a6 6 0 1 1 4 5ZM16 7h.1",
  files:"M2 19V5h7l3 3h10v11ZM3 12h18",
  cog:"M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm4 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  exit:"M10 3H3v18h7m-1-9h12m-5-5 5 5-5 5",
  book:"M2 4q6-1 10 2 4-3 10-2v15q-6-1-10 2-4-3-10-2ZM12 6v15",
  arrow:"M2 12h19m-8-7 8 7-8 7",
  bot:"M3 7h18v13H3ZM12 7V3H9m-2 9v2m10-2v2",
  menu:"M3 6h18M3 12h18M3 18h18",
  cross:"m5 5 14 14M5 19 19 5",
};
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill={name==="play"?"currentColor":"none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="square"><path d={paths[name]}/></svg>
}
