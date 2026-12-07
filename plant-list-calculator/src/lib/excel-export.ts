type Row={group:string;common:string;quantity:number};
type Block={name:string;total:number;rows:Row[]};
const esc=(v:unknown)=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const col=(n:number):string=>n<26?String.fromCharCode(65+n):col(Math.floor(n/26)-1)+col(n%26);
function sheet(data:(string|number)[][],merges:string[]=[],layout=false){
 const last=data.length, width=Math.max(...data.map(r=>r.length));
 return '<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"/></sheetViews><cols>'+Array.from({length:width},(_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(layout?(i%3===1?28:i%3===0?8:12):28)+'" customWidth="1"/>').join('')+'</cols><sheetData>'+data.map((r,y)=>'<row r="'+(y+1)+'" ht="'+(layout&&y===0?32:layout&&y>3&&y<last-2?32:24)+'" customHeight="1">'+r.map((v,x)=>{const s=layout?(y===0?1:y<4||y===last-2?2:y===last-1?3:0):0;const ref=col(x)+(y+1);return typeof v==='number'?'<c r="'+ref+'" s="'+s+'"><v>'+v+'</v></c>':'<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>'}).join('')+'</row>').join('')+'</sheetData>'+(merges.length?'<mergeCells count="'+merges.length+'">'+merges.map(r=>'<mergeCell ref="'+r+'"/>').join('')+'</mergeCells>':'')+'<pageMargins left="0.25" right="0.25" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup orientation="landscape" paperSize="8" fitToWidth="1" fitToHeight="0"/></worksheet>';
}
function zip(files:Record<string,string>){
 const enc=new TextEncoder(),chunks:Uint8Array[]=[],central:Uint8Array[]=[];let offset=0;
 const crc=(data:Uint8Array)=>{let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0};
 const header=(size:number)=>{const b=new Uint8Array(size);return {b,v:new DataView(b.buffer)}};
 for(const [name,source] of Object.entries(files)){const n=enc.encode(name),d=enc.encode(source),c=crc(d);const h=header(30);h.v.setUint32(0,0x04034b50,true);h.v.setUint16(4,20,true);h.v.setUint32(14,c,true);h.v.setUint32(18,d.length,true);h.v.setUint32(22,d.length,true);h.v.setUint16(26,n.length,true);chunks.push(h.b,n,d);
 const z=header(46);z.v.setUint32(0,0x02014b50,true);z.v.setUint16(4,20,true);z.v.setUint16(6,20,true);z.v.setUint32(16,c,true);z.v.setUint32(20,d.length,true);z.v.setUint32(24,d.length,true);z.v.setUint16(28,n.length,true);z.v.setUint32(42,offset,true);central.push(z.b,n);offset+=30+n.length+d.length;}
 const length=central.reduce((s,c)=>s+c.length,0),end=header(22);end.v.setUint32(0,0x06054b50,true);end.v.setUint16(8,Object.keys(files).length,true);end.v.setUint16(10,Object.keys(files).length,true);end.v.setUint32(12,length,true);end.v.setUint32(16,offset,true);
 return new Blob([...chunks,...central,end.b] as BlobPart[],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
export function exportWorkbook(title:string,blocks:Block[],details:(string|number)[][]){
 const w=blocks.length*3,total=blocks.reduce((s,b)=>s+b.total,0),n=Math.max(1,...blocks.map(b=>b.rows.length)),blank=()=>Array(w).fill('') as (string|number)[];
 const data:(string|number)[][]=[blank(),blank(),blank(),blocks.flatMap(()=>['Sr.no','Plant Name','QTY'])];const merges=['A1:'+col(w-1)+'1'];
 data[0][0]=title+' ('+total+')';
 blocks.forEach((b,i)=>{data[1][i*3]=b.name;data[2][i*3]=b.total;merges.push(col(i*3)+'2:'+col(i*3+2)+'2',col(i*3)+'3:'+col(i*3+2)+'3')});
 for(let j=0;j<n;j++)data.push(blocks.flatMap(b=>b.rows[j]?[j+1,b.rows[j].common,b.rows[j].quantity]:['','','']));
 data.push(blocks.flatMap(b=>['Total','',b.total]));blocks.forEach((b,i)=>merges.push(col(i*3)+(n+5)+':'+col(i*3+1)+(n+5)));
 const grand=blank();grand[0]='Total';grand[w-1]=total;data.push(grand);merges.push('A'+(n+6)+':'+col(w-2)+(n+6));
 const files:Record<string,string>={
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+[1,2].map(i=>'<Override PartName="/xl/worksheets/sheet'+i+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>',
 '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Plant Schedule" sheetId="1" r:id="rId1"/><sheet name="Calculation Details" sheetId="2" r:id="rId2"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+[1,2].map(i=>'<Relationship Id="rId'+i+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+i+'.xml"/>').join('')+'<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
 'xl/styles.xml':'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Times New Roman"/></font><font><b/><sz val="14"/><name val="Times New Roman"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+['76933C','D8E4BC','FFFF00'].map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+'</fills><borders count="1"><border>'+['left','right','top','bottom'].map(s=>'<'+s+' style="thin"><color rgb="FF000000"/></'+s+'>').join('')+'<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4">'+[0,2,3,4].map((f,i)=>'<xf numFmtId="0" fontId="'+(i?1:0)+'" fillId="'+f+'" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"'+(i?' horizontal="center"':'')+'/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
 'xl/worksheets/sheet1.xml':sheet(data,merges,true),
 'xl/worksheets/sheet2.xml':sheet(details)
 };
 const url=URL.createObjectURL(zip(files)),a=document.createElement('a');a.href=url;a.download=(title.replace(/[^a-z0-9-]/gi,'_')||'Plant_List')+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
