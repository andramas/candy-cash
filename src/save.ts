import type { SaveData } from './types';
const KEY='color-block-studio-v1';
export const defaults:SaveData={coins:400,level:1,stars:{},highScore:0,bestCombo:0,mostBlocks:0,classicGames:0,totalClears:0,dailyClaim:'',dailyStreak:0,lastLogin:'',sound:true,music:true,haptic:true,language:'en',removeAds:false,rewardedToday:0,rewardedDate:'',achievements:[]};
export function load():SaveData {
  try {const v=JSON.parse(localStorage.getItem(KEY)||'null');return {...defaults,...v};}catch{return {...defaults};}
}
export function save(data:SaveData){localStorage.setItem(KEY,JSON.stringify(data));}
export const today=()=>new Date().toISOString().slice(0,10);
