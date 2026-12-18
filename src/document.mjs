import {Zip} from './zip.mjs';
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main', X='http://www.w3.org/XML/1998/namespace';
const kids=(n,k)=>Array.from(n?.children||[]).filter(x=>x.localName===k);
const child=(n,k)=>kids(n,k)[0];
const all=(n,k)=>Array.from(n?.getElementsByTagNameNS('*',k)||[]);
const attr=(n,k)=>Array.from(n?.attributes||[]).find(x=>x.localName===k)?.value;
const on=n=>n?!['0','false','off'].includes(attr(n,'val')):undefined;
const number=(n,k)=>{const v=attr(n,k);return v==null?undefined:Number(v)};
const tw=(n)=>typeof n==='number'&&isFinite(n)?n/20:undefined;
const mag=(n)=>({magnitude:n||0});
const parser=new DOMParser(),serializer=new XMLSerializer();
function parse(s){const d=parser.parseFromString(s,'application/xml');if(d.querySelector('parsererror'))throw Error('Invalid Word XML.');return d}
function rawStyle(p,r){let o={};const ind=child(p,'ind'),spacing=child(p,'spacing');let start=tw(number(ind,'left')??number(ind,'start'));if(start!==undefined)o.indentStart=mag(start);let first=tw(number(ind,'firstLine')),hang=tw(number(ind,'hanging'));if(first!==undefined||hang!==undefined)o.indentDelta=first??-hang;
 let end=tw(number(ind,'right')??number(ind,'end')); if(end!==undefined)o.indentEnd=mag(end);for(const [key,prop] of [['before','spaceAbove'],['after','spaceBelow']]){let v=tw(number(spacing,key));if(v!==undefined)o[prop]=mag(v)}
 let line=number(spacing,'line');if(line!==undefined)o.lineHeight=attr(spacing,'lineRule')==='auto'||!attr(spacing,'lineRule')?line/240:tw(line)+'pt';let j=attr(child(p,'jc'),'val');if(j)o.align=j==='both'?'justify':j==='start'?'left':j==='end'?'right':j;if(child(p,'numPr'))o.bullet=true;
 for(let [k,p] of [['b','bold'],['i','italic'],['strike','strike'],['smallCaps','smallCaps'],['caps','caps']]){let v=on(child(r,k));if(v!==undefined)o[p]=v}
 let u=child(r,'u');if(u)o.underline=attr(u,'val')!=='none';let sz=number(child(r,'sz'),'val');if(sz)o.size=sz/2;let color=attr(child(r,'color'),'val');if(color&&/^[0-9a-f]{6}$/i.test(color))o.color='#'+color;
 let fonts=child(r,'rFonts'),font=attr(fonts,'ascii')||attr(fonts,'hAnsi');if(font)o.font=font;let base=attr(child(r,'vertAlign'),'val');if(base)o.baseline=base;
 let hi=attr(child(r,'highlight'),'val');if(hi&&hi!=='none')o.originalHighlight=hi;
 if(child(r,'vanish')&&on(child(r,'vanish')))o.hidden=true;return o}
function styleMap(xml){const map=new Map();let defaults={};if(xml){let dd=child(xml.documentElement,'docDefaults'); defaults=rawStyle(child(child(dd,'pPrDefault'),'pPr'),child(child(dd,'rPrDefault'),'rPr'));
 for(let st of all(xml,'style')){let id=attr(st,'styleId');if(!id)continue;let name=attr(child(st,'name'),'val')||id,base=attr(child(st,'basedOn'),'val');let s=rawStyle(child(st,'pPr'),child(st,'rPr')),h=/heading\s*([1-9])/i.exec(name)||/heading\s*([1-9])/i.exec(id);if(h)s.namedStyleType='HEADING_'+h[1];if(/^(title|subtitle)$/i.test(name))s.namedStyleType=name.toUpperCase();map.set(id,{base,s});if(attr(st,'default')==='1'&&attr(st,'type')==='paragraph')map.set('DEFAULT',{base:id,s:{}})}}
 const resolve=(id,seen=new Set())=>{if(!id||seen.has(id)||!map.has(id))return {};seen.add(id);let x=map.get(id);return {...resolve(x.base,seen),...x.s}};
 return {defaults,resolve}}
function createEl(n,k){return n.ownerDocument.createElementNS(n.namespaceURI||W,(n.prefix||'w')+':'+k)}
function setAttr(n,k,v){n.setAttributeNS(n.namespaceURI||W,(n.prefix||'w')+':'+k,String(v))}
function prop(n,tag,first=false){let c=child(n,tag);if(!c){c=createEl(n,tag);if(first)n.insertBefore(c,n.firstChild);else n.append(c)}return c}
function setText(node,value){node.textContent=value;if(/^\s|\s$/.test(value))node.setAttributeNS(X,'xml:space','preserve');else node.removeAttributeNS(X,'space')}
function validText(value){return !/[\x00-\x08\x0A-\x1F\uFFFC]/.test(value)}
function nearest(n,k){for(let x=n.parentElement;x;x=x.parentElement)if(x.localName===k)return x;return null}
function ancestor(n,keys){for(let x=n.parentElement;x;x=x.parentElement)if(keys.includes(x.localName))return true;return false}
function buildCollection(parts,styles,media=new Map()){let pars=[],streams=[],allRuns=[],noteNums={footnote:new Map(),endnote:new Map()},bodyRoots=[];
 function stream(root,part,kind,label,segment=''){let g=[];streams.push(g);function walk(n,inTable=false){for(let el of Array.from(n.children||[])){if(el.localName==='p'){let pp=child(el,'pPr'),styleId=attr(child(pp,'pStyle'),'val');
 let style={...styles.defaults,...styles.resolve('DEFAULT'),...styles.resolve(styleId),...rawStyle(pp,child(pp,'rPr'))};style.indentFirstLine=mag((style.indentStart?.magnitude||0)+(style.indentDelta||0));let p={el,part,kind,label,tab:'',segment,ordinal:pars.length+1,start:0,text:'',style,runs:[],refs:[],inTable,unsafe:ancestor(el,['sdt','del','ins','moveFrom','moveTo']),group:g,idx:g.length,block:false,bib:false,items:[]};g.push(p);pars.push(p);
 function add(text,node,style,unsafe=false,obj=null){let a=p.text.length;p.text+=text;let item={start:a,end:p.text.length,text,node,style,unsafe,obj};p.items.push(item);if(node&&node.localName==='t'){p.runs.push(item);allRuns.push(item)}}
 let fieldDepth=0;for(let run of all(el,'r')){if(nearest(run,'p')!==el||ancestor(run,['del','moveFrom']))continue;let fld=attr(child(run,'fldChar'),'fldCharType');if(fld==='begin')fieldDepth++;let rp=child(run,'rPr'),rs={...style,...styles.resolve(attr(child(rp,'rStyle'),'val')),...rawStyle(null,rp)},unsafe=!!fieldDepth||p.unsafe||ancestor(run,['ins','moveTo','sdt','fldSimple','hyperlink'])||!!child(run,'fldChar')||!!child(run,'instrText');if(ancestor(run,['hyperlink']))rs.link=true;if(fld==='end')fieldDepth=Math.max(0,fieldDepth-1);
 for(let node of Array.from(run.children)){let k=node.localName;if(k==='t'){if(!rs.hidden)add(node.textContent,node,rs,unsafe)}
 else if(k==='tab')add('\t',null,rs,true,{kind:'tab'});
 else if(k==='br'||k==='cr')add('\n',null,rs,true,{kind:attr(node,'type')==='page'?'page':'break'});
 else if(k==='noBreakHyphen')add('‑',null,rs,true);
 else if(k==='softHyphen')add('\u00ad',null,rs,true);
 else if(k==='footnoteReference'||k==='endnoteReference'){let type=k.startsWith('foot')?'footnote':'endnote',id=attr(node,'id'),map=noteNums[type];if(!map.has(id))map.set(id,map.size+1);p.refs.push({offset:p.text.length,id});add('\uFFFC',null,rs,true,{kind:'ref',type,id,num:map.get(id)})}
 else if(k==='drawing'||k==='pict'||k==='object'){let blip=all(node,'blip')[0],vml=all(node,'imagedata')[0];let id=attr(blip,'embed')||attr(vml,'id');add('\uFFFC',null,rs,true,{kind:'object',url:media.get(part+'|'+id)})}
 }}
 }else if(['tbl','tr','tc','sdt','sdtContent','customXml'].includes(el.localName))walk(el,inTable||el.localName==='tbl')}}walk(root);
 return g}
 let body=child(parts.get('word/document.xml').documentElement,'body');if(!body)throw Error('Word document body missing.');bodyRoots.push(body);stream(body,'word/document.xml','body','Document');
 for(let [part,xml] of parts){if(part==='word/document.xml')continue;let named=/word\/(footnotes|endnotes)\.xml/.exec(part);if(named){let type=named[1].slice(0,-1);for(let el of kids(xml.documentElement,type)){let id=attr(el,'id');if(attr(el,'type')||Number(id)<0)continue;let num=noteNums[type].get(id)||id;stream(el,part,'note',(type==='footnote'?'Footnote ':'Endnote ')+num,id)}}else if(/word\/(header|footer)\d*\.xml/.test(part))stream(xml.documentElement,part,part.includes('header')?'headers':'footers',part.includes('header')?'Header':'Footer',part)}
 for(let g of streams){let counts=new Map();for(let p of g)if(p.kind==='body'&&!p.inTable&&!p.style.namedStyleType&&!p.style.bullet&&p.text.trim().split(/\s+/).length>=3){let k=Math.round(p.style.indentStart?.magnitude||0);counts.set(k,(counts.get(k)||0)+1)}let baseline=[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0]?.[0]||0,bib=false;for(let p of g){let t=p.text.replace(/\uFFFC/g,'').trim(),head=/^(bibliography|works cited|references|select bibliography|primary sources and secondary sources)$/i.test(t);if(p.kind==='body'&&head)bib=true;else if(bib&&/^HEADING_[12]$/.test(p.style.namedStyleType||'')&&/^(appendix|chapter\s+\d|index|conclusion)\b/i.test(t))bib=false;p.bib=bib&&!head;p.block=p.kind==='body'&&!p.bib&&!p.inTable&&!p.style.namedStyleType&&!p.style.bullet&&(p.style.indentStart?.magnitude||0)>=baseline+12&&p.style.indentFirstLine.magnitude>=(p.style.indentStart?.magnitude||0)-3&&t.split(/\s+/).length>=8}}
 return {pars,streams,allRuns,noteNums,body,byEl:new Map(pars.map(p=>[p.el,p]))}}
export class WordDocument{
 static async open(buffer,name){let zip=new Zip(buffer);if(!zip.entries.has('word/document.xml'))throw Error('This is not a Word .docx document.');let parts=new Map();for(let path of zip.entries.keys())if(/^word\/(document|footnotes|endnotes|header\d*|footer\d*)\.xml$/.test(path))parts.set(path,parse(await zip.text(path)));let st=await zip.text('word/styles.xml'),media=new Map(),urls=[];for(let [part] of parts){let rels=await zip.text(part.replace(/([^/]+)$/, '_rels/$1.rels'));if(!rels)continue;for(let rel of all(parse(rels),'Relationship')){let id=attr(rel,'Id'),target=attr(rel,'Target');if(!target||attr(rel,'TargetMode')==='External'||!attr(rel,'Type')?.endsWith('/image'))continue;let path=new URL(target,'https://local.invalid/'+part).pathname.slice(1),ext=path.split('.').pop().toLowerCase(),mime=({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',bmp:'image/bmp'})[ext];if(!mime)continue;let bytes=await zip.get(path);if(bytes){let url=URL.createObjectURL(new Blob([bytes],{type:mime}));media.set(part+'|'+id,url);urls.push(url)}}}let d=new WordDocument(zip,parts,styleMap(st?parse(st):null),name);d.media=media;d.urls=urls;d.refresh();return d}
 constructor(zip,parts,styles,name){this.zip=zip;this.parts=parts;this.styles=styles;this.name=name;this.dirty=new Set();this.refresh()}
 refresh(){this.collection=buildCollection(this.parts,this.styles,this.media);return this.collection}
 canEdit(p,a,b){if(p.unsafe||a<0||b<=a)return false;let r=p.items.filter(n=>n.start<b&&n.end>a);return r.length&&r.every(n=>n.node&&!n.unsafe)&&r.reduce((s,n)=>s+Math.min(b,n.end)-Math.max(a,n.start),0)===b-a}
 replace(p,a,b,replacement){if(!this.canEdit(p,a,b))throw Error('This range contains protected fields, tracked changes, links, or embedded objects. Edit it in Word instead.');if(!validText(replacement))throw Error('Use plain text without line breaks.');
 let old=p.text.slice(a,b);if(old===replacement)return false;let prefix=0,suffix=0;while(prefix<old.length&&prefix<replacement.length&&old[prefix]===replacement[prefix])prefix++;while(suffix<old.length-prefix&&suffix<replacement.length-prefix&&old[old.length-1-suffix]===replacement[replacement.length-1-suffix])suffix++;
 let x=a+prefix,y=b-suffix,insert=replacement.slice(prefix,replacement.length-suffix),targets=p.items.filter(n=>n.node&&n.start<y&&n.end>x);
 if(x===y){let n=p.items.find(n=>n.node&&!n.unsafe&&n.start<x&&n.end>=x)||p.items.find(n=>n.node&&!n.unsafe&&n.start===x);if(!n)throw Error('Cannot safely insert text at this location.');let i=x-n.start;setText(n.node,n.text.slice(0,i)+insert+n.text.slice(i));}
 else for(let [i,n] of targets.entries()){let l=Math.max(x-n.start,0),r=Math.min(y-n.start,n.text.length);setText(n.node,n.text.slice(0,l)+(i===0?insert:'')+n.text.slice(r))}
 this.dirty.add(p.part);this.refresh();return true}
 // Only alter the indicated property; no wholesale conversion or reconstruction.
 format(p,a,b,kind){if(!this.canEdit(p,a,b))throw Error('This range includes protected content.');if(kind==='italic'||kind==='roman'){
 let nodes=p.items.filter(n=>n.node&&n.start<b&&n.end>a);for(let n of nodes){let run=n.node.parentElement;if(run.children.length>(child(run,'rPr')?2:1))throw Error('This run contains complex content; edit styling in Word.')}
 for(let n of nodes){let run=n.node.parentElement,l=Math.max(a-n.start,0),r=Math.min(b-n.start,n.text.length);function clone(text){let c=run.cloneNode(true);setText(child(c,'t'),text);return c}
 if(l>0)run.before(clone(n.text.slice(0,l)));let mid=clone(n.text.slice(l,r));run.before(mid);let rp=prop(mid,'rPr',true);setAttr(prop(rp,'i'),'val',kind==='italic'?'1':'0');if(r<n.text.length)run.before(clone(n.text.slice(r)));run.remove()}
 }else if(kind==='indent'){let pp=prop(p.el,'pPr',true),ind=prop(pp,'ind');setAttr(ind,'left','360');setAttr(ind,'hanging','360');ind.removeAttributeNS(ind.namespaceURI,'firstLine')}
 else throw Error('Unsupported formatting operation.');
 this.dirty.add(p.part);this.refresh();return true}
 dispose(){for(let u of this.urls||[])URL.revokeObjectURL(u)}
 download(){for(let part of this.dirty)this.zip.set(part,serializer.serializeToString(this.parts.get(part)));return this.zip.export()}
}
export function sampleDocument(){let zip=new Zip(),esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');let paragraphs=[
 ['Heading1','Reading and interpreting nineteenth-century prose'],
 ['', 'Dr. Ellis argues that the color of the manuscript is important. The essay examines religion, politics and literature in the 19th century.'],
 ['', 'On October 5, 1835, she wrote “the matter is not simple”. The text is carefully-written and has two  spaces here.'],
 ['', 'The study takes place in the 1840’s, and discusses the years 1841-1849. A further 25% of the records were examined.'],
 ['', 'The reading is documented in the following note.'],['Heading2','Bibliography'],
 ['', 'Ellis, Margaret, An Introduction to Literary History (Oxford: Example Press, 2019).']];
 let xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+W+'"><w:body>'+paragraphs.map(([style,t],i)=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+'<w:r><w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>'+(i===4?'<w:r><w:footnoteReference w:id="1"/></w:r>':'')+'</w:p>').join('')+'<w:sectPr/></w:body></w:document>';
 zip.set('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
 zip.set('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 zip.set('word/_rels/document.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
 zip.set('word/document.xml',xml);zip.set('word/footnotes.xml','<w:footnotes xmlns:w="'+W+'"><w:footnote w:id="1"><w:p><w:r><w:footnoteRef/></w:r><w:r><w:t>Margaret Ellis, An Introduction to Literary History (Example Press, 2019), p.42-45</w:t></w:r></w:p></w:footnote></w:footnotes>');
 zip.set('word/styles.xml','<w:styles xmlns:w="'+W+'"><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style></w:styles>');return zip.export()}
