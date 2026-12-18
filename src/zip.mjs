// ZIP32 reader/writer. Original compressed payloads are copied untouched; only modified XML is regenerated.
const enc=new TextEncoder(),dec=new TextDecoder();
const LIMIT=100*1024*1024;
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(buf){let c=0xffffffff;for(const x of buf)c=crcTable[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function concat(arr){let n=arr.reduce((s,x)=>s+x.length,0),out=new Uint8Array(n),p=0;for(let a of arr){out.set(a,p);p+=a.length}return out}
export class Zip {
 constructor(buffer){this.entries=new Map();if(!buffer)return;let u=new Uint8Array(buffer),v=new DataView(u.buffer,u.byteOffset,u.byteLength),e=-1;
 for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===u.length){e=i;break}
 if(e<0)throw Error('Open a Word .docx file (not a legacy .doc file or an encrypted document).');
 let count=v.getUint16(e+10,true),p=v.getUint32(e+16,true);
 if(count>10000||v.getUint16(e+4,true)||v.getUint16(e+6,true))throw Error('Unsupported or unusually large document archive.');
 for(let i=0;i<count;i++){if(p+46>u.length||v.getUint32(p,true)!==0x02014b50)throw Error('Damaged document archive.');
 let flag=v.getUint16(p+8,true),method=v.getUint16(p+10,true),time=v.getUint32(p+12,true),crc=v.getUint32(p+16,true),size=v.getUint32(p+20,true),length=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),el=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),offset=v.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl)),ext=v.getUint32(p+38,true);
 p+=46+nl+el+cl;if(flag&1)throw Error('Encrypted documents are not supported. Save an unencrypted copy first.');
 if(offset+30>u.length||v.getUint32(offset,true)!==0x04034b50)throw Error('Damaged archive entry.');
 let start=offset+30+v.getUint16(offset+26,true)+v.getUint16(offset+28,true);if(start+size>u.length||length>LIMIT)throw Error('Unsupported large or damaged document component.');
 this.entries.set(name,{name,method,time,crc,length,bytes:u.subarray(start,start+size),ext});
 }}
 async get(name){let e=this.entries.get(name);if(!e)return null;if(e.method===0)return e.bytes;if(e.method!==8)throw Error('Unsupported document compression.');
 let reader=new Blob([e.bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[],n=0;
 for(;;){let {done,value}=await reader.read();if(done)break;n+=value.length;if(n>e.length||n>LIMIT){await reader.cancel();throw Error('Document component is too large or invalid.')}parts.push(value)}
 if(n!==e.length)throw Error('Damaged document component.');return concat(parts)}
 async text(name){let a=await this.get(name);return a?dec.decode(a):null}
 set(name,s){let bytes=typeof s==='string'?enc.encode(s):s;this.entries.set(name,{name,method:0,time:this.entries.get(name)?.time||0x00210000,crc:crc32(bytes),length:bytes.length,bytes,ext:0})}
 export(){let locals=[],central=[],pos=0,cs=0;
 for(let e of this.entries.values()){let name=enc.encode(e.name),h=new Uint8Array(30+name.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(8,e.method,true);v.setUint32(10,e.time,true);v.setUint32(14,e.crc,true);v.setUint32(18,e.bytes.length,true);v.setUint32(22,e.length,true);v.setUint16(26,name.length,true);h.set(name,30);locals.push(h,e.bytes);
 let c=new Uint8Array(46+name.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(10,e.method,true);w.setUint32(12,e.time,true);w.setUint32(16,e.crc,true);w.setUint32(20,e.bytes.length,true);w.setUint32(24,e.length,true);w.setUint16(28,name.length,true);w.setUint32(38,e.ext||0,true);w.setUint32(42,pos,true);c.set(name,46);central.push(c);cs+=c.length;pos+=h.length+e.bytes.length}
 let end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,this.entries.size,true);v.setUint16(10,this.entries.size,true);v.setUint32(12,cs,true);v.setUint32(16,pos,true);return new Blob([...locals,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
}
