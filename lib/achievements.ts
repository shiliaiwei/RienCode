export type AchievementMetrics={xp:number;level:number;streak:number;lessons:number;daily:number;badges:number;dailyPeak:number;claims:number};
export const memberTiers=[
 {v:"V1",name:"Beginner",metal:"Rose Bronze",min:1,color:"#E58B78",deep:"#7C352B",light:"#FFD8CE"},
 {v:"V2",name:"Explorer",metal:"Silver",min:2,color:"#C0C7D1",deep:"#59636F",light:"#F4F7FA"},
 {v:"V3",name:"Pro",metal:"Gold",min:3,color:"#E8B84B",deep:"#8A5A12",light:"#FFE9A8"},
 {v:"V4",name:"Elite",metal:"Platinum",min:5,color:"#8FD8FF",deep:"#286B91",light:"#E6F7FF"},
 {v:"V5",name:"Expert",metal:"Diamond",min:7,color:"#B79CFF",deep:"#5B4396",light:"#EEE8FF"},
 {v:"V6",name:"Master",metal:"Black Gold",min:10,color:"#FFD700",deep:"#17130A",light:"#FFF0A6"},
] as const;
export function memberTier(level:number){let i=0;memberTiers.forEach((t,j)=>{if(level>=t.min)i=j});return{...memberTiers[i],index:i}}
export type AwardDef={id:string;name:string;detail:string;target:number;value:(m:AchievementMetrics)=>number;color:string;deep:string;kind:"shield"|"flame"|"gem"|"wing"|"crown"|"star"};
export const awardDefs:AwardDef[]=[
 {id:"first-steps",name:"First Steps",detail:"Complete 1 lesson",target:1,value:m=>m.lessons,color:"#FF9F68",deep:"#8A421F",kind:"shield"},
 {id:"early-builder",name:"Early Builder",detail:"Complete 10 lessons",target:10,value:m=>m.lessons,color:"#FFC800",deep:"#8A6500",kind:"star"},
 {id:"streak-keeper",name:"Streak Keeper",detail:"Reach a 7 day streak",target:7,value:m=>m.streak,color:"#FF7A45",deep:"#8A2F12",kind:"flame"},
 {id:"daily-peak",name:"Daily Peak",detail:"Earn 50 XP in one day",target:50,value:m=>m.dailyPeak,color:"#3EA6FF",deep:"#155E8A",kind:"gem"},
 {id:"xp-hunter",name:"XP Hunter",detail:"Earn 500 total XP",target:500,value:m=>m.xp,color:"#58CC02",deep:"#2F6B08",kind:"wing"},
 {id:"badge-collector",name:"Badge Collector",detail:"Collect 5 badges",target:5,value:m=>m.badges,color:"#B79CFF",deep:"#5B4396",kind:"gem"},
 {id:"course-finisher",name:"Course Finisher",detail:"Complete 60 lessons",target:60,value:m=>m.lessons,color:"#00D5C8",deep:"#08736D",kind:"wing"},
 {id:"claim-master",name:"Claim Master",detail:"Claim 25 rewards",target:25,value:m=>m.claims,color:"#FF6B9D",deep:"#8A2447",kind:"crown"},
 {id:"legend",name:"Legend",detail:"Reach level 10",target:10,value:m=>m.level,color:"#FFD700",deep:"#7A5B00",kind:"crown"},
];
