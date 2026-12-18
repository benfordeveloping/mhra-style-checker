import assert from 'node:assert/strict';
import {audit_, RULES} from '../rules.mjs';
function fixture(){
 let streams=[[],[]],pars=[];
 for(let [idx,content] of [['body','Dr. Ellis wrote about the color of a manuscript in the 19th century. On October 5, 1835, she wrote “the matter is not simple”. She discusses 1841-1849 and 25% growth.'],['body','He called it carefully-written and added two  spaces.'],['note','M. Ellis, A Book (Oxford: Example Press, 2019), p.42-45']].entries()){
 let [kind,text]=content,g=streams[kind==='note'?1:0],p={ordinal:idx+1,start:0,text,kind,style:{},runs:[{start:0,end:text.length,text,style:{}}],refs:[],group:g,idx:g.length,tab:'',segment:kind,label:kind};
 pars.push(p);g.push(p)
 }return {pars,streams,allRuns:pars.flatMap(p=>p.runs)}
}
let r=audit_(fixture(),{spelling:'ize',editorial:true,hart:false},[]).all;
for(let id of ['P05','S01','D03','D01','Q02','D06','P15','T01','N03','N04','N05','N15'])assert(r.some(i=>i.id===id),id);
assert.equal(r.find(i=>i.id==='S01').fix,'colour');assert.equal(r.find(i=>i.id==='Q02').fix,'‘the matter is not simple’');assert(!r.some(i=>i.id.startsWith('H')));
let h=audit_(fixture(),{spelling:'ize',editorial:true,hart:true},[]).all;assert(h.some(i=>i.id==='H01'));assert(h.some(i=>i.fix==='25 per cent'));
let dismissed=audit_(fixture(),{spelling:'ize',editorial:true,hart:false},[r[0].key]).all;assert(!dismissed.some(i=>i.key===r[0].key));
console.log('MHRA rule fixture passed:',r.length,'findings,',Object.keys(RULES).length,'rule definitions.');
