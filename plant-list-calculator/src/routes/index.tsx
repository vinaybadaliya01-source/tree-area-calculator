import { useMemo, useState } from "react";
import { bioSpecies, bioSource } from "../lib/bio-species";
import { exportWorkbook } from "../lib/excel-export";
import { species, type Species } from "../lib/species";
type Layer=Species["layer"];
const layerNames:Layer[]=["Sub-tree","Tree","Canopy"];
const allocations3=[{name:"Sub-tree",layer:"Sub-tree" as Layer,weight:33.33},{name:"Tree",layer:"Tree" as Layer,weight:33.33},{name:"Canopy",layer:"Canopy" as Layer,weight:33.34}];
const allocations5=[{name:"Sub-tree 1",layer:"Sub-tree" as Layer,weight:15},{name:"Tree 1",layer:"Tree" as Layer,weight:15},{name:"Canopy",layer:"Canopy" as Layer,weight:40},{name:"Tree 2",layer:"Tree" as Layer,weight:15},{name:"Sub-tree 2",layer:"Sub-tree" as Layer,weight:15}];
function shareCounts(total:number,weights:number[]){const sum=weights.reduce((a,b)=>a+b,0);if(!sum||!total)return weights.map(()=>0);const vals=weights.map(w=>total*w/sum);const floors=vals.map(Math.floor);let left=total-floors.reduce((a,b)=>a+b,0);const ordered=vals.map((v,i)=>({i,r:v-floors[i]})).sort((a,b)=>b.r-a.r||a.i-b.i);ordered.slice(0,left).forEach(x=>floors[x.i]++);return floors;}
const fmt=(n:number)=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:0}).format(n);
function SpeciesSelectionRow({species,detail,checked,onToggle}:{species:{common:string;botanical:string};detail:string;checked:boolean;onToggle:()=>void}){
  return <label className={checked?"plc-selection-row chosen":"plc-selection-row"}>
    <input type="checkbox" aria-label={species.common} checked={checked} onChange={onToggle}/>
    <span className="plc-custom-check" aria-hidden="true">✓</span>
    <span><strong>{species.common}</strong><small><i>{species.botanical}</i> · {detail}</small></span>
  </label>;
}
export function Index(){
const [system,setSystem]=useState<"cvsp"|"occp">("cvsp");
const [section,setSection]=useState<"miyawaki"|"biodiversity">("miyawaki");
const [plantCount,setPlantCount]=useState("10000");
const [bioCount,setBioCount]=useState("0");
const [plot,setPlot]=useState("");const [location,setLocation]=useState("");const [method,setMethod]=useState<"miyawaki"|"custom">("miyawaki");const [layers,setLayers]=useState<3|5>(3);const [selected,setSelected]=useState<string[]>([]);const [query,setQuery]=useState("");const [activeLayer,setActiveLayer]=useState<Layer|"Bio Fencing">("Sub-tree");const [view,setView]=useState<"setup"|"results">("setup");const [customWeights,setCustomWeights]=useState<Record<Layer,number>>({"Sub-tree":33,"Tree":34,"Canopy":33});
const [bioSelected,setBioSelected]=useState<string[]>([]);
const [bioOverride,setBioOverride]=useState<{id:string;count:number}|null>(null);
const [bioDraft,setBioDraft]=useState<{id:string;value:string}|null>(null);
const limit=1000000000;
const validCount=(value:string)=>Number.isSafeInteger(Number(value))&&Number(value)>=0&&Number(value)<=limit;
const quantity=Math.min(limit,Math.max(0,Math.round(Number(plantCount)||0)));
const chosenBio=bioSpecies.filter(s=>bioSelected.includes(s.botanical));
const pinned=chosenBio.length>1&&chosenBio.some(s=>s.botanical===bioOverride?.id)?bioOverride:null;
const bioTotal=validCount(bioCount)?Number(bioCount):0;
const pinnedCount=pinned?Math.min(pinned.count,bioTotal):0;
const otherCount=chosenBio.length-(pinned?1:0);
const remaining=bioTotal-pinnedCount;
const base=otherCount?Math.floor(remaining/otherCount):0;
let remainder=otherCount?remaining%otherCount:0;
const bioRows=chosenBio.map(s=>({
  ...s, hindi:"", group:"Bio Fencing",
  quantity:s.botanical===pinned?.id?pinnedCount:base+(remainder-- > 0?1:0),
}));
const bioQuantities=new Map(bioRows.map(s=>[s.botanical,s.quantity]));
const bioError=!validCount(bioCount)?"Enter a whole Bio Fencing quantity from 0 to 1 billion.":bioTotal>0&&!chosenBio.length?"Select at least one Bio Fencing species.":"";
function commitBioQuantity(id:string,value:string){
  setBioDraft(null);
  if(!value.trim()||!validCount(value))return;
  const count=Number(value);
  setBioOverride({id,count:Math.min(count,bioTotal)});
}
const bioVisible=bioSpecies.filter(s=>[s.common,s.botanical,s.kind].join(" ").toLowerCase().includes(query.toLowerCase()));
const quantityError=!quantity||Number(plantCount)>limit?"Enter a positive Miyawaki quantity up to 1 billion.":"";
const grandTotal=quantity+bioTotal;
const groups=method==="miyawaki"?(layers===3?allocations3:allocations5):layerNames.map(layer=>({name:layer,layer,weight:customWeights[layer]}));
const allocationError=groups.some(g=>!Number.isFinite(g.weight)||g.weight<0)||!groups.some(g=>g.weight>0)?"Enter a positive allocation for at least one layer.":"";
const counts=shareCounts(quantity,groups.map(g=>g.weight));
const canGenerate=!quantityError&&!allocationError&&!bioError;
const rows=useMemo(()=>groups.flatMap((group,i)=>{const chosen=species.filter(s=>s.layer===group.layer&&selected.includes(s.botanical));const spl=shareCounts(counts[i],chosen.map(()=>1));return chosen.map((s,j)=>({...s,group:group.name,quantity:spl[j]}));}),[selected,quantity,method,layers,customWeights]);
const missing=[...new Set(groups.filter((g,i)=>counts[i]>0&&!selected.some(id=>species.some(s=>s.botanical===id&&s.layer===g.layer))).map(g=>g.layer))];
const visible=species.filter(s=>s.layer===activeLayer&&[s.botanical,s.common,s.hindi].join(" ").toLowerCase().includes(query.toLowerCase()));
const toggle=(s:Species)=>setSelected(old=>old.includes(s.botanical)?old.filter(x=>x!==s.botanical):[...old,s.botanical]);
const allRows=[...rows,...bioRows];
const report=[["Plant List Calculator"],["Plot Name",plot||"Untitled Plot"],["Plot Location",location||"Not specified"],["Plantation Method",method==="miyawaki"?"Miyawaki "+layers+" Layer":"Custom"],["Deduction","0%"],["Miyawaki Quantity",String(quantity)],["Bio Fencing Quantity (separate)",String(bioTotal)],["Grand Total",String(grandTotal)],["Bio Fencing Method","Even split with the latest edited species held at its entered quantity"],["Bio Fencing Source",bioSource],[],["Layer","Allocated Quantity"],...groups.map((g,i)=>[g.name,String(counts[i])]),[],["Layer","Species Name","Hindi Name","Botanical Name","Quantity"],...allRows.map(r=>[r.group,r.common,r.hindi,r.botanical,String(r.quantity)]),[],["TOTAL","","","",String(allRows.reduce((a,b)=>a+b.quantity,0))]];
function downloadExcel(){
const ordered=[...groups.filter(g=>g.layer==="Canopy"),...groups.filter(g=>g.layer==="Tree"),...groups.filter(g=>g.layer==="Sub-tree")];
const blocks:{name:string;total:number;rows:{group:string;common:string;quantity:number}[]}[]=ordered.map(g=>({name:g.name+" Layer ("+Number((g.weight/groups.reduce((a,b)=>a+b.weight,0)*100).toFixed(2))+"%)",total:counts[groups.indexOf(g)],rows:rows.filter(r=>r.group===g.name)}));
blocks.push({name:"Bio Fencing (separate)",total:bioTotal,rows:bioRows});
exportWorkbook(plot||"Plantation Species List",blocks,report);
}
function share(){const message="Plant List Calculator\nPlot: "+(plot||"Untitled Plot")+"\nLocation: "+(location||"Not specified")+"\nMethod: "+(method==="miyawaki"?"Miyawaki "+layers+" Layer":"Custom")+"\nDeduction: 0%\nMiyawaki Quantity: "+fmt(quantity)+"\n"+groups.map((g,i)=>g.name+": "+fmt(counts[i])).join("\n")+"\nBio Fencing Quantity: "+fmt(bioTotal)+"\nGrand total: "+fmt(grandTotal)+"\nSpecies list:\n"+allRows.map(r=>[r.group,r.common,r.botanical].filter(Boolean).join(" | ")+": "+r.quantity).join("\n");const nav=navigator as Navigator&{share?: (data:{text:string})=>Promise<void>};if(nav.share){nav.share({text:message}).catch(()=>{});}else window.open("https://wa.me/?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");}
return <div className="plc-page">
<header className="plc-header"><div className="plc-header-inner"><div className="plc-logo"><span className="plc-logo-mark">✳</span><div><strong>CVSP</strong><small>CATCH VAN SANRASAN PRANALI</small></div></div><div className="plc-header-right"><span className="plc-header-pill">114 Trees + 73 Shrubs / Bamboo</span></div></div></header>
<main className="plc-main"><nav className="plc-system-nav" aria-label="Planning systems"><button className={system==="cvsp"?"active":""} onClick={()=>setSystem("cvsp")}>CVSP</button><button className={system==="occp"?"active":""} onClick={()=>setSystem("occp")}>OCCP Traditional <small>Coming next</small></button></nav>
{system==="cvsp"&&<><p className="plc-eyebrow">CATCH VAN SANRASAN PRANALI</p><nav className="plc-system-nav plc-subnav" aria-label="CVSP sections"><button className={section==="miyawaki"?"active":""} onClick={()=>setSection("miyawaki")}>Miyawaki</button><button className={section==="biodiversity"?"active":""} onClick={()=>setSection("biodiversity")}>Biodiversity <small>Coming next</small></button></nav></>}
{system==="occp"?<section className="plc-panel plc-occp"><div className="plc-eyebrow">OCCP / TRADITIONAL</div><h1>OCCP Traditional</h1><p>This is a separate planning system. Its calculations and export layout will be added after the OCCP Traditional format is provided.</p><button className="plc-primary" onClick={()=>{setSystem("cvsp");setSection("miyawaki")}}>Open CVSP → Miyawaki</button></section>:section==="biodiversity"?<section className="plc-panel plc-occp"><div className="plc-eyebrow">CVSP / BIODIVERSITY</div><h1>Biodiversity</h1><p>This CVSP section is reserved for the Biodiversity format. Its planning rules will be added when provided.</p><button className="plc-primary" onClick={()=>setSection("miyawaki")}>Open Miyawaki →</button></section>:<><div className="plc-hero"><h1>Miyawaki Plant List Calculator</h1><p>Choose species, calculate quantities, and export your plant list.</p></div>
<div className="plc-steps"><button className={view==="setup"?"current":""} onClick={()=>setView("setup")}><span>01</span> Configure plantation</button><span className="plc-step-line"></span><button className={view==="results"?"current":""} onClick={()=>{if(canGenerate&&!missing.length)setView("results")}}><span>02</span> Plant list & exports</button></div>
{view==="setup"?<div className="plc-layout"><div className="plc-left">
<section className="plc-panel"><div className="plc-panel-head"><span className="plc-num">01</span><div><h2>Plot information</h2><p>Identify your project site</p></div></div><div className="plc-fields two"><label>Plot name<input value={plot} onChange={e=>setPlot(e.target.value)} placeholder="e.g. SBI Foundation – Mysore Plot 3"/></label><label>Plot location<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="e.g. Mysuru, Karnataka"/></label></div></section>
<section className="plc-panel"><div className="plc-panel-head"><span className="plc-num">02</span><div><h2>Plantation method</h2><p>Choose a standard Miyawaki ratio or customize it</p></div></div><div className="plc-methods"><button className={method==="miyawaki"?"active":""} onClick={()=>setMethod("miyawaki")}><span className="plc-method-icon">▦</span><strong>Miyawaki</strong><small>Layer-wise planting ratios</small></button><button className={method==="custom"?"active":""} onClick={()=>setMethod("custom")}><span className="plc-method-icon">⚙</span><strong>Custom</strong><small>Set your own layer distribution</small></button></div>
{method==="miyawaki"?<div className="plc-inline"><span>Layer system</span><div className="plc-switch"><button onClick={()=>setLayers(3)} className={layers===3?"active":""}>3 Layers</button><button onClick={()=>setLayers(5)} className={layers===5?"active":""}>5 Layers</button></div></div>:<div className="plc-fields three plc-weights">{layerNames.map(layer=><label key={layer}>{layer} %<input type="number" min="0" max="100" value={customWeights[layer]} onChange={e=>setCustomWeights(w=>({...w,[layer]:Math.min(100,Math.max(0,Number(e.target.value)||0))}))}/></label>)}<p className="plc-note">Ratios are normalized automatically from the values entered.</p></div>}
<div className="plc-ratios">{groups.map((g,i)=><div key={g.name}><div><span>{g.name}</span><strong>{Number((g.weight/groups.reduce((a,b)=>a+b.weight,0)*100||0).toFixed(2))}%</strong></div><span className="plc-track"><i style={{width:(g.weight/groups.reduce((a,b)=>a+b.weight,0)*100||0)+"%"}}/></span></div>)}</div></section>
<section className="plc-panel">
<div className="plc-panel-head"><span className="plc-num">03</span><div><h2>Plantation quantities</h2></div></div>
<div className="plc-fields two">
  <label>Miyawaki Quantity<input type="number" min="1" max={limit} step="1" value={plantCount} onChange={e=>setPlantCount(e.target.value)}/></label>
  <label>Bio Fencing Quantity<input type="number" min="0" max={limit} step="1" value={bioCount} onChange={e=>setBioCount(e.target.value)}/></label>
</div></section>
<section className="plc-panel"><div className="plc-panel-head"><span className="plc-num">04</span><div><h2>Choose plant species</h2><p>Select one or more species for each required layer</p></div></div><div className="plc-tabs">{[...layerNames,"Bio Fencing" as const].map(layer=><button key={layer} className={activeLayer===layer?"active":""} onClick={()=>{setActiveLayer(layer);setQuery("")}}>{layer}<span>{layer==="Bio Fencing"?bioSelected.length:species.filter(s=>s.layer===layer&&selected.includes(s.botanical)).length}</span></button>)}</div>{activeLayer==="Bio Fencing"?<>
<p className="plc-info">Selected species share the Bio Fencing Quantity entered above. Edit one species to split the remainder evenly among the others.</p>
<div className="plc-search"><span>⌕</span><input aria-label="Search Bio Fencing" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search Bio Fencing species…"/></div>
<div className="plc-selectbar"><span>{bioVisible.length} species available</span><div><button onClick={()=>setBioSelected(old=>[...new Set([...old,...bioVisible.map(s=>s.botanical)])])}>Select all</button><button onClick={()=>setBioSelected(old=>old.filter(id=>!bioVisible.some(s=>s.botanical===id)))}>Clear</button></div></div>
<div className="plc-species-list plc-bio-list">{bioVisible.map(s=>{
  const chosen=bioSelected.includes(s.botanical);
  return <div key={s.botanical} className="plc-bio-entry">
    <SpeciesSelectionRow species={s} detail={s.kind} checked={chosen} onToggle={()=>setBioSelected(old=>chosen?old.filter(id=>id!==s.botanical):[...old,s.botanical])}/>
    {chosen && <div className="plc-bio-controls">
      <label>Quantity — {s.common}<input type="number" min="0" max={bioTotal} step="1" readOnly={chosenBio.length===1}
        value={bioDraft?.id===s.botanical?bioDraft.value:bioQuantities.get(s.botanical)??0}
        onChange={e=>setBioDraft({id:s.botanical,value:e.target.value})}
        onBlur={e=>{if(bioDraft?.id===s.botanical)commitBioQuantity(s.botanical,e.target.value);}}
        onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur();}}/></label>
    </div>}
  </div>;
})}</div>
<p className="plc-info">Bio Fencing subtotal: {fmt(bioTotal)} · {bioSelected.length} species selected {bioOverride&&<button type="button" className="plc-outline" onClick={()=>{setBioOverride(null);setBioDraft(null);}}>Split evenly</button>}</p>
</>:<><div className="plc-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={"Search "+activeLayer+" species…"}/></div><div className="plc-selectbar"><span>{visible.length} species available</span><div><button onClick={()=>setSelected(old=>[...new Set([...old,...visible.map(s=>s.botanical)])])}>Select all</button><button onClick={()=>setSelected(old=>old.filter(id=>!visible.some(s=>s.botanical===id)))}>Clear</button></div></div><div className="plc-species-list">{visible.map(s=><SpeciesSelectionRow key={s.botanical} species={s} detail={s.hindi} checked={selected.includes(s.botanical)} onToggle={()=>toggle(s)}/>)}</div></>}<div className="plc-species-foot">Selected: <strong>{selected.length} tree species + {bioSelected.length} Bio Fencing species</strong></div></section>
</div><aside className="plc-right"><div className="plc-summary"><div className="plc-summary-label">MIYAWAKI QUANTITY</div><div className="plc-summary-value">{fmt(quantity)}</div><div className="plc-summary-divider"></div><div className="plc-summary-detail"><span>Plantation method</span><strong>{method==="miyawaki"?"Miyawaki · "+layers+" layer":"Custom"}</strong></div><div className="plc-summary-detail"><span>Deduction</span><strong>0%</strong></div><div className="plc-summary-detail"><span>Selected species</span><strong>{selected.length}</strong></div><div className="plc-summary-divider"></div><div className="plc-summary-label">LAYER DISTRIBUTION</div>{groups.map((g,i)=><div className="plc-layer-count" key={g.name}><span>{g.name}</span><strong>{fmt(counts[i])}</strong></div>)}{missing.length>0?<p className="plc-warning">Select at least one species in: {missing.join(", ")}</p>:null}{quantityError||allocationError||bioError?<p className="plc-warning" role="alert">{quantityError||allocationError||bioError}</p>:null}<button disabled={!canGenerate||missing.length>0} className="plc-primary" onClick={()=>setView("results")}>Generate plant list <span>→</span></button><div className="plc-layer-count"><span>Bio Fencing (separate)</span><strong>{fmt(bioTotal)}</strong></div><div className="plc-layer-count"><span>Grand total</span><strong>{fmt(grandTotal)}</strong></div><p className="plc-summary-hint">Grand total combines Miyawaki and Bio Fencing.</p></div></aside></div>:<div className="plc-results"><div className="plc-results-top"><div><div className="plc-eyebrow">YOUR PLANTATION SCHEDULE</div><h2>{plot||"Plantation Species List"}</h2><p>{location||"Location not specified"} · {method==="miyawaki"?"Miyawaki "+layers+" Layer":"Custom"}</p></div><button className="plc-outline" onClick={()=>setView("setup")}>← Edit selection</button></div><div className="plc-result-stats"><div><span>Miyawaki Quantity</span><strong>{fmt(quantity)}</strong></div><div><span>Bio Fencing Quantity</span><strong>{fmt(bioTotal)}</strong></div><div><span>Grand total</span><strong>{fmt(grandTotal)}</strong></div></div><p className="plc-report-context">Deduction: 0%</p><div className="plc-ratios plc-report-layers">{groups.map((g,i)=><div key={g.name}><div><span>{g.name}</span><strong>{fmt(counts[i])} plants</strong></div></div>)}</div><p className="plc-report-context">Grand total: {fmt(grandTotal)}. {bioTotal>0?<>Bio Fencing source: {bioSource}.</>:null}</p><div className="plc-result-table"><table><thead><tr><th>Layer</th><th>Common name</th><th>Hindi</th><th>Botanical name</th><th className="plc-number">Qty.</th></tr></thead><tbody>{allRows.map((r,i)=><tr key={r.group+r.botanical+i}><td><span className="plc-layer-tag">{r.group}</span></td><td><strong>{r.common}</strong></td><td>{r.hindi}</td><td><i>{r.botanical}</i></td><td className="plc-number"><strong>{fmt(r.quantity)}</strong></td></tr>)}</tbody><tfoot><tr><td colSpan={4}>GRAND TOTAL</td><td className="plc-number">{fmt(allRows.reduce((a,b)=>a+b.quantity,0))}</td></tr></tfoot></table></div><div className="plc-actions"><button className="plc-primary" onClick={()=>window.print()}>↧ View / Save PDF</button><button className="plc-outline" onClick={downloadExcel}>↓ Download Excel</button><button className="plc-outline" onClick={share}>↗ Share calculation</button></div></div>}
</>}</main><footer className="plc-footer"><div><strong>Plant List Calculator</strong><span>Made for practical, precise plantation planning.</span></div><div></div></footer></div>
}






