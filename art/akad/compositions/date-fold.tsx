import React from 'react';
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame} from 'raea';

const paper='#fff4df', burgundy='#542638';
function ease(frame:number,length:number){const t=Math.min(1,Math.max(0,frame/length));return t*t*(3-2*t);}
function DateFold(){
  const f=useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor:burgundy}}>
    {['05','/','06'].map((s,i)=>{const p=i===1?1:ease(f-(i===2?3:0),60),w=i===1?75:238,x=[72,308,382][i];return <div key={s} style={{position:'absolute',left:x,top:i===1?40:34,width:w,height:200,textAlign:'center',fontFamily:'Georgia',fontSize:i===1?138:174,color:paper,opacity:.42+.58*p,transformOrigin:i===0?'right center':'left center',transform:`scaleX(${.25+.75*p})`}}>{s}</div>;})}
  </AbsoluteFill>;
}
function Ink(){const progress=ease(useCurrentFrame(),22);return <AbsoluteFill style={{backgroundColor:'#fffaf0'}}><svg width="256" height="24" viewBox="0 0 256 24"><path d="M8 17 Q108 3 166 9 T246 7" fill="none" stroke={burgundy} strokeWidth="2.8" strokeLinecap="round" strokeDasharray="250" strokeDashoffset={250*(1-progress)}/></svg></AbsoluteFill>;}
registerRoot(()=> <><Composition id="date" component={DateFold} width={700} height={276} fps={24} durationInFrames={65}/><Composition id="ink" component={Ink} width={256} height={24} fps={24} durationInFrames={24}/></>);
