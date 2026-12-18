/** MHRA Auditor 1.0 — personal Google Docs Workspace add-on.
 * Independent, heuristic implementation of MHRA Style Guide, 4th edn (2024).
 * Credit: Modern Humanities Research Association, CC BY-NC 4.0.
 * https://www.mhra.org.uk/style/ | doi:10.59860/msg.b47db8a
 * No external text processing. Uses Google Docs advanced service and CardService.
 */
const GUIDE='https://www.mhra.org.uk/style/';
const MARK={red:0.99,green:0.88,blue:0.46};
const PAGE=5, MAX_MARKS=600;
const GROUPS=['All','Quotations','Punctuation','Spelling','Dates & numbers','Notes & citations','Bibliography','Typography & layout','Editorial review'];
const BRITISH_PAIRS = `
color colour
favor favour
honor honour
labor labour
neighbor neighbour
harbor harbour
flavor flavour
odor odour
rumor rumour
humor humour
behavior behaviour
savior saviour
splendor splendour
vigor vigour
valor valour
clamor clamour
rancor rancour
candor candour
endeavor endeavour
rigor rigour
armor armour
parlor parlour
mold mould
smolder smoulder
molt moult
center centre
theater theatre
liter litre
fiber fibre
caliber calibre
saber sabre
specter spectre
luster lustre
defense defence
offense offence
pretense pretence
analyze analyse
paralyze paralyse
catalyze catalyse
traveling travelling
traveled travelled
traveler traveller
travelers travellers
canceling cancelling
canceled cancelled
labeling labelling
labeled labelled
modeling modelling
modeled modelled
modeler modeller
leveling levelling
leveled levelled
signaling signalling
signaled signalled
counseling counselling
counseled counselled
counselor counsellor
counselors counsellors
fueling fuelling
fueled fuelled
jewelry jewellery
jeweler jeweller
worshiping worshipping
worshiped worshipped
worshiper worshipper
kidnaping kidnapping
kidnaped kidnapped
marvelous marvellous
marvelously marvellously
favorable favourable
favorably favourably
unfavorable unfavourable
unfavorably unfavourably
favorite favourite
favorites favourites
honorable honourable
honorably honourably
dishonorable dishonourable
colorful colourful
colorless colourless
humorless humourless
neighborhood neighbourhood
neighborhoods neighbourhoods
behavioral behavioural
behaviors behaviours
willful wilful
willfully wilfully
willfulness wilfulness
skillful skilful
skillfully skilfully
fulfill fulfil
fulfillment fulfilment
installment instalment
distill distil
etiology aetiology
etiological aetiological
anemia anaemia
anemic anaemic
anesthesia anaesthesia
anesthetic anaesthetic
pediatric paediatric
pediatrics paediatrics
monolog monologue
plow plough
plows ploughs
plowed ploughed
plowing ploughing
skeptic sceptic
skeptics sceptics
skeptical sceptical
skepticism scepticism
cozy cosy
cozier cosier
coziest cosiest
gray grey
grayish greyish
pajamas pyjamas
mustache moustache
mustaches moustaches
omelet omelette
omelets omelettes
aluminum aluminium
enrollment enrolment
enroll enrol
practiced practised
practicing practising
analyzes analyses
analyzed analysed
analyzing analysing
paralyzed paralysed
paralyzing paralysing
catalyzed catalysed
catalyzing catalysing
checkbook chequebook
checkbooks chequebooks
airplane aeroplane
airplanes aeroplanes
defenses defences
offenses offences
diarrhea diarrhoea
esophagus oesophagus
hemorrhage haemorrhage
paleontology palaeontology
paleography palaeography
archeology archaeology
archeological archaeological
woolen woollen
woolens woollens
defenseless defenceless
`;
const OXFORD_VERBS = `organize recognize realize summarize criticize characterize categorize normalize internalize externalize emphasize specialize standardize modernize civilize authorize apologize generalize minimize maximize prioritize sympathize sensitize traumatize scandalize relativize theorize systematize utilize visualize formalize idealize moralize rationalize naturalize personalize centralize decentralize secularize spiritualize evangelize baptize canonize memorize publicize popularize symbolize synthesize harmonize materialize immortalize legalize legitimize stabilize mobilize neutralize polarize industrialize colonize decriminalize hospitalize penalize capitalize socialize localize finalize randomize optimize jeopardize dramatize classicize memorialize digitize characterize recognize itemize epitomize alphabetize contextualize conceptualize dogmatize hypothesize synchronize typologize mechanize westernize americanize anglicize christianize institutionalize popularize politicize privatize atomize objectivize pluralize standardize stigmatize revitalize universalize philosophize lexicalize metabolize`;
const RULES={};
function rule_(id,group,ref,message){RULES[id]={group,ref,message};}
// Registry: editorial checks are deliberately distinguished from MHRA requirements.
[
['Q01','Quotations','2.12–2.14','Running quotation exceeds 40 words: consider a displayed quotation.'],
['Q02','Quotations','2.13','Outer quotation normally takes single quotation marks. Check nesting.'],
['Q03','Quotations','2.13','Nested quotation normally takes double quotation marks.'],
['Q04','Quotations','2.14','Displayed quotation appears to have enclosing quotation marks. Remove only the outer pair.'],
['Q05','Quotations','2.14','Possible block quotation introduced by a comma: consider a complete lead-in ending in a colon. Not every comma is wrong.'],
['Q06','Quotations','2.14','Possible displayed quotation interrupts an unfinished sentence. Recast the lead-in as a complete unit.'],
['Q07','Quotations','2.14','Possible block quotation has first-line indentation. Check original paragraph divisions.'],
['Q08','Quotations','2.14','Possible block quotation lacks space before it.'],
['Q09','Quotations','2.14','Possible block quotation lacks space after it.'],
['Q10','Quotations','2.14','Possible block quotation lacks normal terminal punctuation. Check the source.'],
['Q11','Quotations','2.14','Possible standalone long quotation lacks left indentation.'],
['Q12','Quotations','2.13','Check the full stop: integrated quoted fragments normally have the stop outside. A complete introduced sentence may retain it inside.'],
['Q13','Quotations','2.12(d)','Mark an editorial omission in a quotation with bracketed ellipsis. Verify it is an omission, not original punctuation.'],
['Q14','Quotations','2.13','Verse line division in a running quotation normally uses a spaced vertical bar.'],
['Q15','Quotations','2.12–2.14','Unpaired curly quotation mark: check nesting, apostrophes or a quotation continued across paragraphs.'],
['Q16','Quotations','2.14','Check double quotation marks inside a displayed quotation: the first level should normally be single.'],
['Q17','Quotations','2.13','Possible punctuation before parenthetical citation: normally place sentence punctuation after the citation.'],
['Q18','Quotations','2.14','Possible opening editorial interpolation in displayed quotation; consider moving explanation to lead-in.'],
['Q19','Quotations','2.14','Possible long quotation in a footnote: normally move substantial quotations to main text.'],
['Q20','Quotations','2.13','More than one verse divider in a quotation: review whether it should be displayed.'],
['P01','Punctuation','2.7','Use a spaced em dash for parenthetical interruption.'],
['P02','Punctuation','2.7','Use an unspaced en dash in a numerical range. Verify this is a range, not a minus sign or identifier.'],
['P03','Punctuation','2.7','Check punctuation immediately adjacent to a dash.'],
['P04','Punctuation','2.8','A comma immediately before a parenthetical opening bracket is normally unnecessary.'],
['P05','Punctuation','2.10','Contractions ending with the last letter of the full word normally omit the full stop.'],
['P06','Punctuation','2.10','Capital-letter acronyms normally omit full stops.'],
['P07','Punctuation','2.10','Lower-case Latin abbreviations use full stops without internal spaces.'],
['P08','Punctuation','2.10','Abbreviation normally requires a full stop and following space.'],
['P09','Punctuation','2.10','Use the appropriate edition/editor abbreviation.'],
['P10','Punctuation','4.3(e)','Personal initials normally have stops and intervening spaces. Verify this is a personal name.'],
['P11','Punctuation','2.5','Possible missing serial comma in a list of three or more items; MHRA journal style normally includes it.'],
['P12','Punctuation','2.3','Check apostrophe in possessive or plural.'],
['P13','Punctuation','2.8','Check punctuation at the end of an integrated parenthesis.'],
['P14','Punctuation','2.9–2.10','Consider spelling out this abbreviation in running prose if clearer.'],
['P15','Punctuation','2.6','Adverb ending in -ly normally needs no hyphen before a participle/adjective.'],
['P16','Punctuation','2.7','Use an em dash rather than a double hyphen in prose.'],
['S01','Spelling','2.1','Possible non-British spelling. Preserve original sources and proper names.'],
['S02','Spelling','2.1','Spelling differs from selected -ize/-ise house style.'],
['S03','Spelling','2.1','Check noun/verb or computing context before changing the spelling.'],
['S04','Spelling','2.1','This verb retains -ise in both spelling modes.'],
['D01','Dates & numbers','5.1','Use day–month–year order, without a comma or ordinal suffix.'],
['D02','Dates & numbers','5.1','Use an unadorned decade plural.'],
['D03','Dates & numbers','5.1','Spell out century ordinals.'],
['D04','Dates & numbers','5.1','Use c. followed by a space for approximate dates.'],
['D05','Dates & numbers','5.1','Use between … and … or from … to … rather than a dash after these prepositions.'],
['D06','Dates & numbers','5.2','Check range elision: within the same hundred retain two final digits.'],
['D07','Dates & numbers','5.2','Four-digit ranges crossing a hundred normally retain both years in full.'],
['D08','Dates & numbers','5.2','Numbers through 100 are normally written out in non-statistical prose; check exceptions for age, dates, references and measures.'],
['D09','Dates & numbers','5.2','Numbers below 10,000 normally omit thousands separators outside tables.'],
['D10','Dates & numbers','5.2','Numbers of 10,000 and above normally use comma grouping outside tables.'],
['D11','Dates & numbers','5.1','Check era abbreviation: no full stops, normally small capitals, AD before a year; BC/BCE/CE/AH after.'],
['D12','Dates & numbers','5.2','Numbers beginning a prose sentence should normally be written out.'],
['D13','Dates & numbers','5.1','Month names in dates should be written in full.'],
['D14','Dates & numbers','5.2','BCE ranges should retain both endpoints in full.'],
['N01','Notes & citations','2.16','Footnote marker normally follows punctuation.'],
['N02','Notes & citations','2.16','Footnote marker normally precedes a dash.'],
['N03','Notes & citations','2.16','Footnote should normally end with a full stop.'],
['N04','Notes & citations','7.3–7.4','Use p. for one page and pp. for page ranges.'],
['N05','Notes & citations','7.3–7.4','Insert a space after the page abbreviation.'],
['N06','Notes & citations','7.3–7.4','Page abbreviation normally includes a full stop.'],
['N07','Notes & citations','7.4','Likely journal citation: include pp. before page extent (fourth edition).'],
['N08','Notes & citations','7.4','Likely journal citation: verify issue number, if available.'],
['N09','Notes & citations','7.4','Likely journal citation: supply DOI if one exists. Do not invent it.'],
['N10','Notes & citations','6.2','Format DOI as lowercase doi: immediately followed by the identifier.'],
['N11','Notes & citations','6.2','DOI normally uses identifier notation, not a resolver URL. Verify the identifier.'],
['N12','Notes & citations','6.2','DOIs do not normally need an access date or angle brackets.'],
['N13','Notes & citations','6.3','URL in reference should normally be enclosed in angle brackets.'],
['N14','Notes & citations','6.3','URL citation needs an actual access date in square brackets; do not invent one.'],
['N15','Notes & citations','7.3(a)','Fourth edition usually omits publication place; retain when historically or bibliographically useful.'],
['N16','Notes & citations','7.12','Review abbreviated citation: ensure the first full reference and a clear short title where needed.'],
['N17','Notes & citations','7.3–7.4','Possible citation missing a page number after the page abbreviation.'],
['N18','Notes & citations','7.3(d)','Bible references use chapter and verse separated by a full stop and space; check the chosen house convention.'],
['N19','Notes & citations','7.3(d)','Bible book number normally uses small-cap roman numerals; review manually.'],
['N20','Notes & citations','7.13','Possible author–date citation: MHRA uses a colon before the locator. Check which citation system applies.'],
['N21','Notes & citations','7.3–7.4','Possible cited title not italicized: check whether this is a book/journal title rather than an article or series.'],
['N22','Notes & citations','7.3','Check ed. by / trans. by for editor or translator following the title.'],
['N23','Notes & citations','7.4','Likely journal citation: use volume.issue rather than volume(issue) where appropriate.'],
['N24','Notes & citations','7.7','Possible manuscript reference: review fol. / fols and archive/shelfmark details.'],
['N25','Notes & citations','7.3','Check capitalization of volume/part labels and roman numerals against the source type.'],
['N26','Notes & citations','7.3; 8.3','For more than three authors, give the first author followed by and others rather than et al. Verify author count.'],
['B01','Bibliography','8.1–8.3','Possible bibliography entry has author in given-name-first order; check inversion.'],
['B02','Bibliography','8.2','Possible alphabetization inconsistency between consecutive entries. Check particles, anonymous works and repeated authors.'],
['B03','Bibliography','8.3','Check final punctuation of bibliography entry: MHRA examples normally omit a final full stop.'],
['B04','Bibliography','8.3–8.4','Check bibliography hanging indent and consistency with your institution’s layout.'],
['B05','Bibliography','8.3','Possible duplicate bibliography entry.'],
['T01','Typography & layout','1.2','Repeated internal spaces: check whether intentional alignment is being simulated.'],
['T02','Typography & layout','1.2','Tab character in prose: check whether paragraph layout should be used instead.'],
['T03','Typography & layout','1.2','Possible manual spacing at paragraph start. Use paragraph formatting where appropriate.'],
['T04','Typography & layout','2.12–2.13','Straight quote/apostrophe: review for typographic quotation marks.'],
['T05','Typography & layout','2.12(d)','Use a consistent typographic bracketed ellipsis.'],
['T06','Typography & layout','3.7','Check whether an established foreign phrase needs italics; context matters.'],
['T07','Typography & layout','3.8; 7.3(d)','Names of biblical books and Bible normally appear in roman, not italics, when referring to scripture itself.'],
['T08','Typography & layout','2.11','Check italic punctuation adjacent to a change of font style.'],
['T09','Typography & layout','1.2','Excessive empty paragraphs: use paragraph spacing where suitable.'],
['T10','Typography & layout','3.1–3.3','Check capitalization of a historical period or religious proper name.'],
['T11','Typography & layout','1.2','Check heading hierarchy: a heading level appears to have been skipped.'],
['E01','Editorial review','Editorial (not MHRA)','Possible sentence fragment: check whether to join to preceding sentence.'],
['E02','Editorial review','Editorial (not MHRA)','Possible accidental paragraph split: next paragraph starts in lower case.'],
['E03','Editorial review','Editorial (not MHRA)','Very long paragraph: consider a break at a change of argument.'],
['E04','Editorial review','Editorial (not MHRA)','Possible adjacent duplicate word.'],
['E05','Editorial review','Editorial (not MHRA)','Possible missing space after punctuation. Check abbreviations and URLs.'],
['E06','Editorial review','Editorial (not MHRA)','Possible space before punctuation.'],
['E07','Editorial review','Editorial (not MHRA)','Repeated punctuation: check if accidental.'],
['E08','Editorial review','Editorial (not MHRA)','Possible unbalanced parentheses or square brackets.'],
['E09','Editorial review','Editorial (not MHRA)','Potentially inconsistent spelling or hyphenation of the same term.'],
['E10','Editorial review','Editorial (not MHRA)','Possible blank or incomplete reference.']
].forEach(x=>rule_(...x));

function dictionary_(mode){const out=Object.create(null);const add=(a,b,id)=>{if(a!==b)out[a]={b,id};};
 for(const line of BRITISH_PAIRS.trim().split(/\n/)){const [a,b]=line.trim().split(/\s+/);add(a,b,'S01');if(a.endsWith('or')&&b.endsWith('our'))for(const s of ['s','ed','ing'])add(a+s,b+s,'S01');if(a.endsWith('er')&&b.endsWith('re'))add(a+'s',b+'s','S01');if(a.endsWith('yze')){for(const s of ['s','d','r','rs'])add(a+s,b+s,'S01');add(a.slice(0,-1)+'ing',b.slice(0,-1)+'ing','S01');}}
 function forms(a,b,id){add(a,b,id);for(const s of ['s','d','r','rs'])add(a+s,b+s,id);add(a.slice(0,-1)+'ing',b.slice(0,-1)+'ing',id);add(a.slice(0,-1)+'ation',b.slice(0,-1)+'ation',id);add(a.slice(0,-1)+'ations',b.slice(0,-1)+'ations',id);}
 for(const z of new Set(OXFORD_VERBS.trim().split(/\s+/))){const s=z.slice(0,-3)+'ise';forms(mode==='ize'?s:z,mode==='ize'?z:s,'S02');}
 for(const s of 'advertise advise apprise chastise comprise compromise demise despise devise enterprise excise exercise franchise improvise incise revise supervise surmise surprise televise'.split(' ')){const z=s.slice(0,-3)+'ize';forms(z,s,'S04');}
 // Some British spellings are optional/context-specific: never auto-suggest them as definite errors.
 for(const k of ['centered','centering','meter','meters','curb','tire','tires','license','practice','practices','judgment','judgments','medieval','sulfur','sulfate','program','programs','gray','grayish','grayest','grayer','enroll','enrollment','fulfill','fulfillment','distill','appall','appalls','skeptic','skeptics','skepticism','skeptical','acknowledgment','abridgment','luster','caliber','fiber']){if(['fiber','caliber','luster','enroll','enrollment','fulfill','fulfillment','skeptic','skeptics','skepticism','skeptical','gray','grayish'].includes(k))continue;delete out[k];}
 return out;}
function case_(a,b){return a===a.toUpperCase()?b.toUpperCase():a[0]===a[0].toUpperCase()?b[0].toUpperCase()+b.slice(1):b;}
function hash_(s){return s;}
function mag_(x){return x&&typeof x.magnitude==='number'?x.magnitude:0;}
function words_(t){return (t.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length;}
function normal_(p){return !p.style.namedStyleType||p.style.namedStyleType==='NORMAL_TEXT';}
function textEnd_(p){return p.text.replace(/[\s\uFFFC]+$/g,'').length;}
function plain_(p){return p.text.replace(/\uFFFC/g,'').trim();}
function quoteInfo_(s){const spans=[],unmatched=[],stack=[];function isLetter(x){return !!x&&/[\p{L}\p{N}]/u.test(x);}for(let i=0;i<s.length;i++){const c=s[i],prev=s[i-1],next=s[i+1];if(c==='‘'||c==='“'){stack.push({a:i,c,depth:stack.length});continue;}if(c==='’'){if(isLetter(prev)&&isLetter(next))continue;if(!stack.some(q=>q.c==='‘'))continue;if(isLetter(prev)&&!isLetter(next)&&/[sS]/.test(prev)&&stack[stack.length-1]?.c!=='‘')continue;const q=stack[stack.length-1];if(q?.c==='‘'){stack.pop();spans.push({...q,b:i+1});}else unmatched.push(i);continue;}if(c==='”'){const q=stack[stack.length-1];if(q?.c==='“'){stack.pop();spans.push({...q,b:i+1});}else unmatched.push(i);}}
 for(const q of stack){unmatched.push(q.a);spans.push({...q,b:s.length,open:true});}
 // Straight-quoted strings are protected for spelling, but not treated as reliable nested quotations.
 const straight=/"[^"\n]+"|(?:^|(?<=[\s(]))'[^'\n]+?'(?=$|[\s.,;:!?)]|\uFFFC)/g;let m;while((m=straight.exec(s)))spans.push({a:m.index,b:m.index+m[0].length,c:m[0][0],depth:0,straight:true});
 return {spans,unmatched};}
function styleAt_(p,i){return p.runs.find(r=>r.start<=p.start+i&&r.end>p.start+i);}
function sameRun_(p,a,b){return p.runs.find(r=>r.start<=p.start+a&&r.end>=p.start+b&&!r.unsafe);}
function numberWords_(n,ordinal){const ones=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];const ord=['zeroth','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth'];const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];if(n<20)return (ordinal?ord:ones)[n];if(n===100)return ordinal?'hundredth':'one hundred';if(n<100){const t=tens[Math.floor(n/10)],r=n%10;return r?t+'-'+(ordinal?ord:ones)[r]:ordinal?t.slice(0,-1)+'ieth':t;}return null;}
function audit_(doc,prefs,ignored){const c=doc,all=[],seen=new Set(),skip=new Set(ignored||[]),dict=dictionary_(prefs.spelling),variants={},bibSeen=new Set();
 function issue(p,id,a,b,fix,detail){if(!RULES[id]||(!prefs.editorial&&RULES[id].group==='Editorial review'))return;if(!Number.isFinite(a)||!Number.isFinite(b))return;a=Math.max(0,a);b=Math.min(textEnd_(p),b);if(b<=a)return;const original=p.text.slice(a,b);if((!original.trim()&&!['T01','T02','T03'].includes(id))||original.includes('\uFFFC')||original.includes('\n'))return;const key=hash_([id,p.ordinal,p.start+a,original,p.text.slice(Math.max(0,a-18),b+18)].join('|'));if(seen.has(key)||skip.has(key))return;seen.add(key);const r=sameRun_(p,a,b);if((typeof fix==='string'&&((p.block||quoteInfo_(p.text).spans.some(q=>a<q.b&&b>q.a))&&!['Q02','Q03','T04','T05','Q12'].includes(id)))||!r||p.unsafe||r.style.link||r.style.italic||r.unsafe||fix===original||typeof fix!=='string')fix=null;all.push({key,id,p,a,b,original,fix,detail:detail||'',context:p.text.slice(Math.max(0,a-65),Math.min(p.text.length,b+65)).replace(/\uFFFC/g,'[note/object]').trim()});}
 function first(p,id,detail){const m=/\S[^\uFFFC\n]{0,75}/.exec(p.text);if(m)issue(p,id,m.index,m.index+m[0].trimEnd().length,null,detail);}
 function last(p,id,detail){const end=textEnd_(p);let a=Math.max(0,end-70);while(a<end&&/\s|\uFFFC/.test(p.text[a]))a++;issue(p,id,a,end,null,detail);}
 for(const p of c.pars){const s=p.text.slice(0,textEnd_(p)),t=s.trim();if(!t)continue;const qi=quoteInfo_(s),urlSpans=[];for(const m of s.matchAll(/(?:https?:\/\/|doi:\s*10\.)[^\s<>\]]+/gi))urlSpans.push([m.index,m.index+m[0].length]);const quote=(a,b)=>qi.spans.some(q=>a<q.b&&b>q.a),url=(a,b)=>urlSpans.some(q=>a<q[1]&&b>q[0]);const protected_=(a,b)=>p.block||quote(a,b)||url(a,b)||p.bib;const isProse=p.kind==='body'&&!p.bib&&!p.inTable&&normal_(p)&&!p.style.bullet;const citation=p.kind==='note'||p.bib;
 function scan(id,re,fn,opts){opts=opts||{};for(const m of s.matchAll(re)){let a=m.index,b=a+m[0].length;if(!opts.urls&&url(a,b))continue;if(!opts.quoted&&protected_(a,b))continue;const f=fn?fn(m,a,b):null;if(f===false)continue;if(f&&typeof f==='object')issue(p,id,f.a??a,f.b??b,f.fix??null,f.detail);else issue(p,id,a,b,typeof f==='string'?f:null);}}
 // Quotations: original spellings and other lexical rules are protected.
 for(const q of qi.spans){if(q.open)continue;const inner=s.slice(q.a+1,q.b-1),n=words_(inner);if(!q.depth&&!p.block&&!p.bib&&n>40)issue(p,p.kind==='note'?'Q19':'Q01',q.a,q.b,null,n+' words in detected quotation');if(!q.depth&&!p.block&&(q.c==='“'||q.c==='"'))issue(p,'Q02',q.a,q.b,'‘'+inner+'’');if(q.depth===1&&q.c==='‘'&&!p.block)issue(p,'Q03',q.a,q.b,'“'+inner+'”');if(p.block&&q.depth===0&&q.c==='“'&&!(q.a===s.search(/\S/)&&q.b===s.length))issue(p,'Q16',q.a,q.b,null);if(!p.block&&q.depth===0&&!q.straight&&/\.$/.test(inner)&&q.b===s.length&&/\b(?:as|of|is|was|were|be|called|termed|described as|the phrase|the word)\s+$/i.test(s.slice(0,q.a)))issue(p,'Q12',q.b-2,q.b,null);if(/\S\|\S|\S\|\s|\s\|\S/.test(inner))issue(p,'Q14',q.a,q.b,null);if((inner.match(/\|/g)||[]).length>1)issue(p,'Q20',q.a,q.b,null);if(!p.block&&!q.depth&&/[.!?]$/.test(inner)&&/^\s*\((?:p{1,2}\.|[A-Z][^)]*\d)/.test(s.slice(q.b)))issue(p,'Q17',q.b-2,q.b,null);if(!p.block&&q.a===s.search(/\S/)&&q.b===s.length&&n>40)issue(p,'Q11',q.a,q.b,null);}
 for(const a of qi.unmatched)if(!p.block&&!p.bib&&p.kind==='body')issue(p,'Q15',a,a+1,null);
 if(p.block){let j=p.idx-1,k=p.idx+1;while(j>=0&&!plain_(p.group[j]))j--;while(k<p.group.length&&!plain_(p.group[k]))k++;const prev=p.group[j],next=p.group[k],head=!prev?.block,tail=!next?.block;if(head){const lead=prev&&plain_(prev);if(lead){const end=textEnd_(prev);if(/,$/.test(lead))issue(prev,'Q05',end-1,end,null,'Review the comma before the indented passage: '+lead.slice(-100));else if(!/[.:;!?…]$/.test(lead))last(prev,'Q06');if(j===p.idx-1&&mag_(prev.style.spaceBelow)+mag_(p.style.spaceAbove)<5)first(p,'Q08');}if(mag_(p.style.indentFirstLine)>mag_(p.style.indentStart)+3)first(p,'Q07');if(/^[‘“"']/.test(t)&&words_(t)>20)first(p,'Q04','Check whether mark encloses the entire quotation or opens speech.');if(/^\S+\s+\[[^\]]+\]/.test(t))first(p,'Q18');}if(tail){if(next&&k===p.idx+1&&mag_(p.style.spaceBelow)+mag_(next.style.spaceAbove)<5)last(p,'Q09');if(!/[.!?…][’”\])]*$/.test(t))last(p,'Q10');}}
 scan('Q13',/(?<![\[.])(?:\.{3}|…)(?![\].])/g,(m,a,b)=>quote(a,b)||p.block?null:false,{quoted:true});
 scan('T05',/\[\s*\.\s*\.\s*\.\s*\]/g,()=> '[…]',{quoted:true});
 scan('T04',/["']/g,(m,a)=>url(a,a+1)?false:m[0]==="'"&&/\p{L}/u.test(s[a-1]||'')&&/\p{L}/u.test(s[a+1]||'')?'’':null,{quoted:true});
 // Punctuation and spelling: only unprotected prose. No silent changes to source texts.
 scan('P01',/(?<=\S)[ \t]+[–—][ \t]+(?=\S)|(?<=\p{L})—(?=\p{L})|(?<=\p{L})—[ \t]+(?=\p{L})|(?<=\p{L})[ \t]+—(?=\p{L})/gu,m=>m[0]===' — '?false:/\d/.test(s[m.index-1]||'')&&/\d/.test(s[m.index+m[0].length]||'')?false:' — ');
 scan('P16',/(?<=\p{L})\s*--\s*(?=\p{L})/gu,()=> ' — ');
 scan('P03',/[,;:]\s*[—–]|[—–]\s*[,;:]/g);
 scan('P04',/,\s+(?=\()/g,()=> ' ');
 scan('P05',/\b(?:Dr|Mr|Mrs|Ms|Jr|Sr|St|Mme|Mlle|vols|eds|fols|sigs)\.(?=\s+\S)/g,m=>m[0].slice(0,-1),{quoted:citation});
 scan('P06',/\b(?:U\.K\.|U\.S\.A\.|U\.S\.|M\.H\.R\.A\.|M\.L\.A\.|P[hH]\.D\.|M\.P[hH]il\.|B\.A\.|M\.A\.)/g,m=>m[0].replace(/\./g,''));
 scan('P07',/\b(?:e\.\s+g\.|i\.\s+e\.|a\.\s+m\.|p\.\s+m\.|n\.\s+d\.|n\.\s+p\.)/gi,m=>m[0].replace(/\s/g,''),{quoted:citation});
 scan('P08',/\b(?:Prof|vol|no|ch|fig|ed|trans|rev|cf|ibid)\.(?=[A-Za-z0-9])/gi,m=>m[0]+' ',{quoted:citation});
 scan('P09',/\b(?:edn\.|eds\.|\d+(?:st|nd|rd|th)\s+ed\.)(?=\s|[,;)]|$)/gi,()=>citation?null:false,{quoted:citation}); // additional citation checks below
 scan('P10',/\b(?:[A-Z]\.){2,4}(?=\s+[A-Z][a-z])/g,m=>m[0].replace(/\.(?=[A-Z])/g,'. '),{quoted:citation});
 scan('P11',/\b[\p{L}]+,\s+[\p{L}]+\s+(?:and|or)\s+[\p{L}]+/gu,m=>m[0].replace(/\s+(and|or)\s+/,', $1 '));
 scan('P12',/\b(?:its|whose|yours|hers|theirs)[’'](?=\s|[.,;:!?])/gi);
 scan('P13',/\w\s+\([^()]+[.!?]\)(?=\s*$)/g);
 scan('P14',/^(?:e\.g\.|i\.e\.)/gi,()=>isProse?null:false);
 scan('P15',/\b(?:historically|particularly|highly|deeply|fully|widely|newly|carefully|closely|extremely|entirely|largely|recently|previously|severely|socially|theologically|psychologically)-[a-z]+\b/gi,m=>m[0].replace('-',' '));
 if(!p.block&&!p.bib&&p.kind==='body')for(const m of s.matchAll(/\b[A-Za-z]+\b/g)){const a=m.index,b=a+m[0].length,w=m[0],k=w.toLowerCase(),r=styleAt_(p,a);if(protected_(a,b)||r?.style.italic||r?.style.link||w===w.toUpperCase()||!dict[k])continue;const d=dict[k];issue(p,d.id,a,b,case_(w,d.b));}
 scan('S03',/\b(?:practice[sd]?|practise[sd]?|licen[cs]e[sd]?|program(?:me)?s?|disk|disc|meter|metre)\b/gi,(m)=>isProse&&/^(?:license|licenses|program|programs|disk)$/i.test(m[0])?null:false);
 // Dates and numerical spans.
 const month='January|February|March|April|May|June|July|August|September|October|November|December';
 scan('D01',new RegExp('\\b('+month+')\\s+(\\d{1,2})(?:st|nd|rd|th)?[,]?\\s+(\\d{3,4})\\b','g'),m=>m[2]+' '+m[1]+' '+m[3],{quoted:citation});
 scan('D01',new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)\\s+('+month+')(?:,)?(\\s+\\d{3,4})?\\b','gi'),m=>m[1]+' '+m[2]+(m[3]||''),{quoted:citation});
 scan('D01',new RegExp('\\b(\\d{1,2}\\s+(?:'+month+')),\\s*(\\d{3,4})\\b','g'),m=>m[1]+' '+m[2],{quoted:citation});
 scan('D13',/\b(\d{1,2})(?:st|nd|rd|th)?\s+(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.?\s+(\d{3,4})\b/g,m=>{const months={Jan:'January',Feb:'February',Mar:'March',Apr:'April',Jun:'June',Jul:'July',Aug:'August',Sep:'September',Sept:'September',Oct:'October',Nov:'November',Dec:'December'};return m[1]+' '+months[m[2]]+' '+m[3];},{quoted:citation});
 scan('D02',/\b(\d{2}|\d{4})[’']s\b/g,m=>m[1]+'s',{quoted:citation});
 scan('D03',/\b(\d{1,2})(?:st|nd|rd|th)(?=[ -]centur(?:y|ies)\b)/gi,m=>numberWords_(Number(m[1]),true));
 scan('D04',/\b(?:ca\.?\s+|circa\s+|c\.(?=\d))(?=\d{3,4}\b)/gi,()=> 'c. ');
 scan('D05',/\b(?:between|from)\s+\d{3,4}\s*[–-]\s*\d{2,4}\b/gi);
 scan('P02',/\b(\d{1,4})(\s*[-–]\s*)(\d{1,4})\b/g,m=>m[2]==='–'?false:((citation||m[1].length===4||/\bpp?\.\s*$/.test(s.slice(Math.max(0,m.index-8),m.index)))&& !/\d[-–]\d/.test(s.slice(m.index+m[0].length,m.index+m[0].length+5))?{a:m.index+m[1].length,b:m.index+m[1].length+m[2].length,fix:'–'}:null),{quoted:citation});
 scan('D06',/\b(\d{3,4})\s*[–-]\s*(\d{3,4}|\d)\b/g,m=>{if(/^\s*(?:BC|BCE)\b/i.test(s.slice(m.index+m[0].length)))return false;const a=+m[1],b=+m[2];if(m[2].length===1)return null;if(b>a&&Math.floor(a/100)===Math.floor(b/100))return m[1]+'–'+m[2].slice(-2);return false;},{quoted:citation});
 scan('D07',/\b(\d{4})[–-](\d{2})\b/g,m=>Number(m[2])<Number(m[1].slice(-2))?null:false,{quoted:citation});
 scan('D14',/\b\d{3,4}[–-]\d{1,2}\s+(?:BC|BCE)\b/g,()=>null,{quoted:citation});
 scan('D09',/\b[1-9],\d{3}\b(?![,.]\d)/g,m=>!p.inTable?m[0].replace(',',''):false,{quoted:citation});
 scan('D10',/\b[1-9]\d{4,8}\b/g,m=>!p.inTable&&!citation&&isProse?null:false);
 scan('D11',/\b(?:B\.C\.(?:E\.)?|A\.D\.|C\.E\.|A\.H\.)|\b\d{1,4}\s+AD\b/g,()=>null,{quoted:citation});
 if(isProse&&!p.block){scan('D08',/\b(?:[1-9]|[1-9]\d|100)\b/g,(m,a,b)=>{const before=s.slice(Math.max(0,a-28),a),after=s.slice(b,b+28);if(/(?:[\d.,:–\-\/]|\b(?:age|aged|chapter|part|volume|vol\.|p\.|pp\.|no\.|fig\.|figure|table|book|section|verse|line|tract|act|scene|at|in|on)\s*)$/i.test(before)||/^(?:\s*(?:[\d.,:–\-\/%]|st\b|nd\b|rd\b|th\b|BC\b|CE\b|years? old|am\b|pm\b|kg\b|cm\b|mm\b|pt\b|mph\b|per cent|January|February|March|April|May|June|July|August|September|October|November|December))/.test(after))return false;return null;});scan('D12',/^\s*\d{1,3}\s+(?=[A-Z]?[a-z])/g);}

// Supplementary Oxford editorial checks; MHRA takes priority.
if(prefs.hart&&isProse&&!p.block){
 scan('H01',/\b\d+(?:\.\d+)?\s*%/g,m=>m[0].replace(/\s*%/,' per cent'));
 scan('H02',/\b(?:[A-Z][a-z]+s)[’'](?=\s+[a-z])/g,()=>null);
 scan('H03',/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) year old(?=\s+[a-z])/gi,m=>m[0].replace(/ /g,'-'));
 scan('H04',/\b(?:reeducat\w*|reelect\w*|reenter\w*|reexamin\w*|deemphasiz\w*)\b/gi,m=>m[0].slice(0,2)+'-'+m[0].slice(2));
}
 // Footnotes and citations. These rules can inspect citation punctuation but do not alter cited titles.
 for(const f of p.refs){const a=f.offset,before=p.text.slice(0,a).trimEnd(),after=p.text.slice(a+1).trimStart();if(/^[.,;:!?]/.test(after)){const j=p.text.indexOf(after,a+1);issue(p,'N01',j,j+1,null,'Move actual footnote marker after punctuation manually.');}if(/[—–]$/.test(before)){const j=before.length-1;issue(p,'N02',j,j+1,null,'Move actual footnote marker before dash manually.');}}
 if(p.kind==='note'&&!p.group.slice(p.idx+1).some(q=>plain_(q))&&!/\.$/.test(t)){const e=textEnd_(p);issue(p,'N03',e-1,e,p.text[e-1]+'.');}
 if(citation){scan('N04',/\bp\.\s*\d+\s*[-–]\s*\d+|\bpp\.\s*\d+\b(?!\s*[-–,]\s*\d)/g,m=>m[0].startsWith('pp.')?{a:m.index,b:m.index+3,fix:'p.'}:{a:m.index,b:m.index+2,fix:'pp.'},{quoted:true});scan('N05',/\bpp?\.(?=\d)/g,m=>m[0]+' ',{quoted:true});scan('N06',/\bpp?\s+(?=\d)/g,m=>m[0].trim()+'. ',{quoted:true});scan('N17',/\bpp?\.\s*(?=$|[;)])/g,()=>null,{quoted:true});
 const journal=/,\s*(\d{1,4})(?:\.(\d+(?:[–-]\d+)?))?\s*\((\d{4}(?:[–-]\d{2,4})?)\),\s*(?:(pp?\.)\s*)?(\d{1,5})(?:\s*[–-]\s*(\d{1,5}))?/g;
 for(const m of s.matchAll(journal)){const a=m.index,b=a+m[0].length;if(!m[4]&&m[6])issue(p,'N07',a,b,null,'Add pp. before article page extent.');if(!m[2])issue(p,'N08',a,b,null);if(!/\bdoi\s*:|https?:\/\/(?:dx\.)?doi\.org\//i.test(s))issue(p,'N09',a,b,null);}
 scan('N23',/\b\d+\s*\(\d+\)\s*\(\d{4}\)/g,()=>null,{quoted:true});
 scan('N15',/\(([A-Z][\p{L}. -]{2,40}):\s*[^()]{2,90},\s*\d{4}[a-z]?\)/gu,()=>null,{quoted:true});
 scan('N16',/\b(?:op\.\s*cit\.|loc\.\s*cit\.)/gi,()=>null,{quoted:true});
 scan('N22',/\b(?:edited by|translated by|trans\.\s+(?!by\b)[A-Z]|ed\.\s+(?!by\b)[A-Z])/g,()=>null,{quoted:true});
 scan('N24',/\b(?:folio|folios|fols\.|fol\s+\d)\b/gi,()=>null,{quoted:true});
 scan('N25',/\b(?:Vol\.|Volume|vol\.)\s+\d+\b/g,()=>null,{quoted:true});scan('N26',/\bet\s+al\./gi,()=>null,{quoted:true});
 // Candidate book title: between author comma and publisher/year, with no italic run.
 const book=(p.bib?/^[^,]{2,70},\s*[^,()]{1,70},\s*([^,()‘“][^,()]{5,140})\s+\([^()]*\b\d{4}\b[^()]*\)/:/^[^,]{3,70},\s*([^,()‘“][^,()]{5,140})\s+\([^()]*\b\d{4}\b[^()]*\)/).exec(s);if(book){const title=book[1].trim(),a=s.indexOf(title);if(a>=0&&!p.runs.some(r=>r.start<p.start+a+title.length&&r.end>p.start+a&&r.style.italic)&&!/[‘’“”]/.test(title))issue(p,'N21',a,a+title.length,null);}
 }
 scan('N10',/\bdoi\s*:\s*(?=10\.\d{4,9}\/)/gi,m=>m[0]==='doi:'?false:'doi:',{quoted:true,urls:true});
 scan('N11',/https?:\/\/(?:dx\.)?doi\.org\/10\.\d{4,9}\/[^\s<>\]]+/gi,m=>m[0].replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'doi:'),{quoted:true,urls:true});
 scan('N12',/<(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:)\S+>|\bdoi:\S+\s+\[accessed [^\]]+\]/gi,()=>null,{quoted:true,urls:true});
 if(citation)for(const m of s.matchAll(/https?:\/\/[^\s<>\]]+/gi)){if(/https?:\/\/(?:dx\.)?doi\.org\//i.test(m[0]))continue;const a=m.index,b=a+m[0].length;if(s[a-1]!=='<'||s[b]!=='>')issue(p,'N13',a,b,null);if(!/\[accessed\s+\d{1,2}\s+[A-Za-z]+\s+\d{4}\]/i.test(s.slice(b,b+90)))issue(p,'N14',a,b,null);}
 const bible='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Matt\\.|Mark|Luke|John|Acts|Romans|Rom\\.|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation|Wisdom|Sirach|Ecclesiasticus|Tobit|Judith|Maccabees|Esdras|Baruch';
 scan('N18',new RegExp('\\b(?:[123]\\s+)?(?:'+bible+')\\s+\\d{1,3}:\\d{1,3}\\b','g'),()=>null,{quoted:citation});scan('N19',new RegExp('\\b[123]\\s+(?:Samuel|Kings|Chronicles|Corinthians|Thessalonians|Timothy|Peter|John|Maccabees|Esdras)\\s+\\d','g'),()=>null,{quoted:citation});
 scan('N20',/\([A-Z][a-z]+\s+\d{4}[a-z]?,\s*\d+\)/g);
 // Bibliography: detect only likely entries; subsections and labels not automatically edited.
 if(p.bib&&t.length>40&&!/^HEADING_/.test(p.style.namedStyleType||'')){const prior=p.group[p.idx-1];if(/^[A-Z][\p{L}’'-]+\s+[A-Z][\p{L}’'-]+,/u.test(t))first(p,'B01');if(prior?.bib&&/^[A-Z][\p{L}’'-]+,/u.test(plain_(prior))&&/^[A-Z][\p{L}’'-]+,/u.test(t)){const a=plain_(prior).split(',')[0],b=t.split(',')[0];if(a.localeCompare(b,'en',{sensitivity:'base'})>0)first(p,'B02',a+' → '+b);}if(/\.$/.test(t)&&!/(?:etc|ed|trans|vol|no|p|pp|ibid|n\.d|n\.p)\.$/i.test(t)){let e=textEnd_(p);issue(p,'B03',e-1,e,'');}if(mag_(p.style.indentStart)-mag_(p.style.indentFirstLine)<8){let m=/\S+/.exec(s);if(m)issue(p,'B04',m.index,m.index+m[0].length,null);}const k=t.toLowerCase().replace(/\s+/g,' ').replace(/[.]+$/,'');if(bibSeen.has(k))first(p,'B05');bibSeen.add(k);}
 // Typography and editorial: review signals, not an assertion of grammatical error.
 scan('T01',/(?<=\S) {2,}(?=\S)/g,()=>p.inTable?false:' ');
 scan('T02',/\t+/g,()=>isProse?null:false);
 scan('T03',/^ {2,}(?=\S)/g,()=>isProse?null:false);
 scan('T06',/\b(?:sine qua non|prima facie|ipso facto|vis-à-vis|sturm und drang|ad hoc|a priori|a posteriori)\b/gi,(m,a)=>styleAt_(p,a)?.style.italic?false:null);
 scan('T07',new RegExp('\\b(?:Bible|'+bible+')\\b','g'),(m,a)=>styleAt_(p,a)?.style.italic?null:false,{quoted:true});
 for(const r of p.runs){if(r.style.italic&&/^[,.;:!?]\s*$/.test(r.text)){const a=r.start-p.start;issue(p,'T08',a,a+r.text.trimEnd().length,null);}}
 scan('T10',/\b(?:victorian|georgian|hanoverian|elizabethan|renaissance|middle ages|new testament|old testament|roman catholic)\b/g,()=>null);
 if(prefs.editorial&&isProse&&!p.block){scan('E01',/^(?:With the additional qualifier|Namely,|Such as\b|Including\b|In particular,?\s+(?:the|that)\b)[^.!?]+[.!?]/g);const prev=p.group[p.idx-1];if(prev&&plain_(prev)&&!/[-–—:]$/.test(plain_(prev))&&/^[a-z]/.test(t)&&!/^\w+:\/\//.test(t))first(p,'E02');if(words_(t)>240)first(p,'E03',words_(t)+' words in paragraph');}
 scan('E04',/\b([A-Za-z]{2,})\s+\1\b/gi,m=>/^(?:had|that|very|bye|no)$/i.test(m[1])?null:null);
 scan('E05',/(?<=[a-z])[,;:](?=[a-zA-Z])/g,()=>null);
 scan('E06',/\s+[,;!?](?=\s|$)/g,()=>null);
 scan('E07',/[,:;]{2,}|[!?]{2,}/g,()=>null);
 if(!p.block&&!p.bib&&!p.inTable){const opens=(s.match(/\(/g)||[]).length,closes=(s.match(/\)/g)||[]).length,bs=(s.match(/\[/g)||[]).length,be=(s.match(/\]/g)||[]).length;if(opens!==closes||bs!==be)first(p,'E08');}
 if(citation&&/(?:\bpp?\.\s*$|\bdoi:\s*$|\baccessed\s*\]\s*$)/i.test(t))last(p,'E10');
 }
 // Cross-paragraph checks.
 for(const g of c.streams){let blank=0,heading=0;for(const p of g){if(!plain_(p)){blank++;continue;}if(blank>=2&&p.kind==='body'&&!p.inTable)first(p,'T09',blank+' preceding blank paragraphs');blank=0;const m=/^HEADING_(\d)$/.exec(p.style.namedStyleType||'');if(m){const h=+m[1];if(heading&&h>heading+1)first(p,'T11','Previous heading level '+heading+'; current '+h);heading=h;}}}
 // Detect variant hyphenation only when both forms occur in author prose.
 const families=[['psychobiography','psycho-biography'],['psychoanalysis','psycho-analysis'],['psychobiographical','psycho-biographical'],['psychoanalytic','psycho-analytic'],['psychohistory','psycho-history'],['overbearing','over-bearing'],['nonetheless','none the less'],['centrepiece','centre-piece'],['upbringing','up-bringing']];
 if(prefs.editorial)for(const family of families){const hits=family.map(()=>[]);for(const p of c.pars){if(p.kind!=='body'||p.block||p.bib)continue;const q=quoteInfo_(p.text);family.forEach((v,i)=>{const re=new RegExp('\\b'+v+'\\b','gi');for(const m of p.text.matchAll(re))if(!q.spans.some(x=>m.index<x.b&&m.index+m[0].length>x.a))hits[i].push([p,m]);});}if(hits.every(h=>h.length)){const loser=hits[0].length>=hits[1].length?1:0;for(const [p,m] of hits[loser])issue(p,'E09',m.index,m.index+m[0].length,null,'Also found '+family[1-loser]+'; choose consistent usage.');}}
 all.sort((a,b)=>a.p.ordinal-b.p.ordinal||a.a-b.a||a.id.localeCompare(b.id));return {all,collection:c};}


rule_('H01','Hart’s Rules','Oxford editorial convention','In general running text, consider “per cent” rather than the percent symbol; retain symbols in statistical material.');
rule_('H02','Hart’s Rules','Oxford editorial convention','Review the possessive of a singular personal name ending in s: an additional s is often appropriate. Check classical names, plurals and pronunciation.');
rule_('H03','Hart’s Rules','Oxford editorial convention','Hyphenate an age expression when it functions as a compound adjective before a noun.');
rule_('H04','Hart’s Rules','Oxford editorial convention','Consider a hyphen at this prefix boundary to avoid consecutive vowels or ambiguity.');
GROUPS.push('Hart’s Rules');
export {audit_, RULES, GROUPS};
