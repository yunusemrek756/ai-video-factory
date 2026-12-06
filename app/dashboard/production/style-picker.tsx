"use client";
import {useState,useTransition} from "react";
import Link from "next/link";
import {Check,Settings2,Layers,Palette,Play} from "lucide-react";
import {Badge,Modal} from "@/components/dashboard/ui";
import {styles,styleIds,type StyleId} from "@/lib/production/styles";
import {presets} from "@/lib/production/presets";
import {saveDesign} from "./preferences";
import {ProductionForm} from "./form";
import {Art} from "./art";
type Design={template:number;style:StyleId;duration:number};
type Scene={id:string;title:string;start:number;end:number;detail:React.ReactNode};
export function StylePicker({id,title,status,initial,token,revision,write,ready,scenes,audio,children}:{id:string;title:string;status:string;initial:Design;token:string;revision:string;write:"content"|"rewrite"|null;ready:boolean;scenes:Scene[];audio:React.ReactNode;children:React.ReactNode}){
 const [draft,set]=useState(initial),[tab,switchTab]=useState(0),[group,filter]=useState("Tümü"),[preview,show]=useState(-1),[scene,pick]=useState(0),[message,say]=useState(""),[pending,start]=useTransition(),[expanded,expand]=useState(false);
 const dirty=draft.template!==initial.template||draft.style!==initial.style||draft.duration!==initial.duration;
 const active=scenes[scene]??scenes[0],style=styles[draft.style],preset=presets[preview],current=presets[draft.template];
 function update(changes:Partial<Design>){set({...draft,...changes});say("")}
 function save(){start(async()=>{try{say(await saveDesign(id,token,{...draft,kind:"studio-v1"})||"Tercihler kaydedildi.")}catch{say("Bağlantı kesildi. Taslağın korunuyor, tekrar dene.")}})}
 return <div className="stack"><div className="line"><div><Link className="link" href="/dashboard/production">← Projelerim</Link><h1>{title}</h1></div><div className="wrap"><Badge value={status}/><a className="btn primary" href="#options"><Settings2/>Üretim ayarları</a></div></div>
 <div className="split editing"><div className="stack">{audio}
 <div className="wrap"><button aria-pressed={tab===0} onClick={()=>switchTab(0)}><Layers/>Şablonlar</button><button aria-pressed={tab===1} onClick={()=>switchTab(1)}><Palette/>Görsel stil</button><button aria-pressed={expanded} onClick={()=>expand(!expanded)}>{expanded?"Daralt":"Tümünü göster"}</button></div>
 {tab===0?<><div className="strip">{["Tümü","Bilgi","Hikâye","Tanıtım"].map(g=><button key={g} aria-pressed={group===g} onClick={()=>filter(g)}>{g}</button>)}</div>
 <div className={"tiles choices "+(expanded?"expanded":"")}>{presets.map((p,i)=>group==="Tümü"||group===p.group?<button key={p.name} className="choice" aria-pressed={draft.template===i} disabled={pending} onClick={()=>show(i)}><Art index={i}/><strong>{p.name}</strong><small>{p.duration} sn · {styles[p.style].name}</small>{draft.template===i&&<Check/>}</button>:null)}</div></>:<div className={"tiles choices portrait "+(expanded?"expanded":"")}>{styleIds.map((key,i)=><button key={key} className="choice" aria-pressed={draft.style===key} disabled={pending} onClick={()=>update({style:key})}><Art index={[0,1,4][i]}/><strong style={{fontFamily:styles[key].font}}>{styles[key].name}</strong><small>{styles[key].detail}</small>{draft.style===key&&<Check/>}</button>)}</div>}
 <small>Kapaklar temsili. Gerçek kurgu, ses ve zamanlama hazır olduğunda önizlenir.</small>
 <section className="box stack"><div className="line"><h2>Sahneler · {scenes.length}</h2><small>30 kare/sn</small></div>
 {active?<><div className="strip">{scenes.map((s,i)=><button key={s.id} className="shot" aria-pressed={active.id===s.id} onClick={()=>pick(i)}><Play/><b>{i+1}. {s.title}</b><small>{(s.start/30).toFixed(1)} – {(s.end/30).toFixed(1)} sn</small></button>)}</div>
 {scenes.map(s=><div key={s.id} hidden={s.id!==active.id}>{s.detail}</div>)}</>:<p>Sahne planı senaryoyla birlikte burada görünecek.</p>}</section>{children}</div>
 <aside id="options" className="box stack"><h2>Proje ayarları</h2><div className="line">Biçim <b>9:16 · 1080 × 1920</b></div><div className="line">Şablon <b>{current?.name??"Özel"}</b></div><div className="line">Stil <b>{style.name}</b></div><small>{style.detail}</small>
 <label>Sonraki senaryo hedefi · <b>{draft.duration} sn</b><input className="w-full" type="range" min="30" max="60" step="30" value={draft.duration} disabled={pending} onChange={e=>update({duration:Number(e.target.value)})}/><span className="line"><small>30 sn</small><small>60 sn</small></span></label>
 <small>Kaydetmek mevcut metni, sesi ve sahneleri korur. Süre ve anlatım planı bir sonraki senaryo üretiminde, stil sonraki MP4’te kullanılır.</small>
 <button className="primary" disabled={!dirty||pending} onClick={save}>{pending?"Kaydediliyor…":"Tercihleri kaydet"}</button>{dirty&&<button disabled={pending} onClick={()=>update(initial)}>Değişiklikleri geri al</button>}<p role="status">{message||(dirty?"Kaydedilmemiş değişiklikler var.":"")}</p>
 {write&&!dirty&&<ProductionForm id={id} intent={write} title={write==="rewrite"?"Senaryoyu yeniden üret":"Konsept ve senaryo üret"}><input type="hidden" name="duration" value={draft.duration}/><small>İngilizce üretim API kullanır.{write==="rewrite"&&" Yeni sürüm onay bekleyecek."}</small></ProductionForm>}
 {status==="SCRIPT_REVIEW"&&<a className="btn" href="#script">Senaryoyu incele</a>}
 {status==="VOICE_GENERATING"&&<a className="btn" href="#voice">Seslendirmeye geç</a>}
 {ready&&<><h2>Önizleme</h2><iframe key={revision+draft.style+active?.id} className="preview" title="Remotion önizleme" src={"/api/production/preview/"+id+"?style="+draft.style+"&frame="+(active?.start??0)}/>
 {!dirty&&["COMPLETED","REVIEW_REQUIRED"].includes(status)&&<ProductionForm id={id} intent="render" title="MP4 üret"><input type="hidden" name="style" value={draft.style}/></ProductionForm>}</>}
 {status==="RENDERING"&&<Link href="/dashboard/renders">Render işini izle →</Link>}<Link className="link" href={"/dashboard/library?project="+id}>Proje videoları →</Link></aside></div>
 {preset&&<Modal title={preset.name} close={()=>show(-1)}><Art index={preview}/><p>{preset.plan}</p><p>{preset.duration} sn · {styles[preset.style].name} · {styles[preset.style].detail}</p><p>Yalnızca taslak tercihleri değişir. Mevcut içerik korunur. Kalıcı olması için tercihleri kaydet.</p><button className="primary" onClick={()=>{update({template:preview,style:preset.style,duration:preset.duration});show(-1);document.getElementById("options")?.scrollIntoView()}}>Taslağa uygula</button><button onClick={()=>show(-1)}>Vazgeç</button></Modal>}</div>
}

