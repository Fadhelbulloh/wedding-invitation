import { readJson } from './storage.ts';

export type Household = { greeting:string; members:{id:string;name:string}[]; category:string; noteMode:'personal'|'default'; personalNote:string };
export type Notes = {general:string; categories:Record<string,string>};
const defaults: Notes = {general:'Tanggal 5 Juni nanti kami menikah. Kami senang sekali kalau bisa bertemu di Masjid Darussalam.', categories:{family:'Tanggal 5 Juni nanti kami akad. Kami ingin Tante dan Om duduk bersama keluarga hari itu. Semoga bisa datang, ya.'}};
export function readNotes(){return readJson('letter-notes.json',defaults);}
export function resolveNote(h:Household,n:Notes){return h.noteMode==='personal' && h.personalNote.trim() ? h.personalNote : (Object.hasOwn(n.categories,h.category) && n.categories[h.category]) || n.general;}
export async function listHouseholds():Promise<Record<string,Household>> {
  const [entries, edits]=await Promise.all([readJson<Record<string,string|Household>>('guests.json',{}),readJson<Record<string,Pick<Household,'greeting'|'noteMode'|'personalNote'>>>('letters.json',{})]);
  return Object.fromEntries(Object.entries(entries).map(([token,entry])=>{
    const h:Household=typeof entry==='string'?{greeting:`Untuk ${entry},`,members:[{id:'member-1',name:entry}],category:'',noteMode:'default',personalNote:''}:entry;
    return [token,{...h,...(Object.hasOwn(edits,token)?edits[token]:{})}];
  }));
}
export async function loadHousehold(token:string){const rows=await listHouseholds();return Object.hasOwn(rows,token)?rows[token]:null;}
