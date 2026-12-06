import {AudioPlayer} from '@/components/dashboard/audio-player';
import {StylePicker} from "./style-picker";
import {videoStyle} from "@/lib/production/styles";
import Link from "next/link";
import {db} from "@/lib/db";
import {requireUser} from "@/lib/auth/current-user";
import {Projects} from "@/components/dashboard/projects";
import {projectFields} from "@/lib/queries/projects";
import {preferences} from "@/lib/production/preferences";
import {Badge} from "@/components/dashboard/ui";
import {ProductionForm} from "./form";
import {timeline} from "@/lib/production/timeline";
import {RenderRefresh} from "./refresh";

import {Tracks} from "./tracks";
const panel="rounded-lg border border-border bg-surface p-5 space-y-3";
export default async function ProductionPage({searchParams}:{searchParams:Promise<{project?:string}>}){
  const user=await requireUser(),{project}=await searchParams;
  if(!project)return <Projects all rows={await db.project.findMany({where:{userId:user.id},orderBy:{updatedAt:"desc"},select:projectFields})}/>;
  const id=project;
  const p=id?await db.project.findFirst({where:{id,userId:user.id},include:{researchSources:true,factualClaims:true,videoConcepts:{orderBy:{createdAt:"desc"},take:1},scripts:{orderBy:{createdAt:"desc"},take:1,include:{versions:{orderBy:{versionNumber:"desc"},take:1},storyboards:{orderBy:{createdAt:"desc"},take:1,include:{scenePlans:{orderBy:{orderIndex:"asc"}}}}}},audioAssets:{orderBy:{createdAt:"desc"},take:1},renderJobs:{orderBy:{queuedAt:"desc"},take:5},generatedVideos:{orderBy:{createdAt:"desc"},take:5},activityLogs:{orderBy:{createdAt:"desc"},take:12},apiUsage:true}}):null;
  if(!p)return <Link href="/dashboard/production">Proje bulunamadı. Projelerime dön →</Link>;
  const idea=p?.videoConcepts[0],script=p?.scripts[0],audio=p?.audioAssets[0];
  const last=p?.renderJobs[0]?.outputFormat;
  const initial=videoStyle(last && typeof last==="object" && "style" in last ? last.style : null);
  const pref=await preferences(p.id);
  const t=audio?await timeline(p.id).catch(()=>null):null;
  let frame=0;
  const scenes=t?t.scenes.map((s,i)=>({id:s.id,title:s.title,start:s.start,end:s.end,detail:<div className="stack"><h3>{s.title}</h3><p>{s.description}</p>
  {["COMPLETED","REVIEW_REQUIRED"].includes(p.status)&&<>          <ProductionForm id={p.id} intent="edit" title="Düzenlemeyi kaydet"><input type="hidden" name="scene" value={s.id}/>
          {i<t.scenes.length-1 && <label>Bitiş karesi <input className="bg-bg" name="end" type="number" min={s.start+1} max={t.scenes[i+1].end-1} defaultValue={s.end}/></label>}
          {t.captions.filter(c=>c.start>=s.start&&c.start<s.end).map(c=><label key={c.id} className="block">{c.start}–{c.end} <input className="bg-bg" name={"caption-"+c.id} defaultValue={c.text}/></label>)}</ProductionForm>
          <ProductionForm id={p.id} intent="regenerate" title="Sahneyi yeniden üret"><input type="hidden" name="scene" value={s.id}/></ProductionForm>
</>}</div>})):(script?.storyboards.flatMap(b=>b.scenePlans)??[]).map(s=>{
   const start=frame;frame+=s.approxDurationSec*30;
   return {id:s.id,title:s.purpose,start,end:frame,detail:<p>{s.visualDescription}</p>};
  });
  const write=!idea&&["QUEUED","RESEARCHING"].includes(p.status)?"content":idea&&["SCRIPT_REVIEW","VOICE_GENERATING"].includes(p.status)?"rewrite":null;
  return <StylePicker key={p.id} id={p.id} title={p.title} status={p.status} token={pref.token} initial={pref.value??{template:-1,style:initial,duration:idea?.approxDurationSec===60?60:30}} revision={p.updatedAt.toISOString()} ready={!!t} scenes={scenes} write={write}
  audio={<>{!p.trendCandidateId&&<details className="box"><summary>Video fikri</summary><p className="plan-prompt">{p.topic}</p></details>}<div className="box line"><b>Seslendirme</b>{audio?.filePath?<><AudioPlayer key={audio.id} id={audio.id}/>{!t&&<p>Zaman çizelgesi yüklenemedi. Üretim geçmişini kontrol et.</p>}</>:<small>Ses henüz hazır değil</small>}</div></>}>
  <div className="later stack"><RenderRefresh active={p.status==="RENDERING"}/>
  {t&&<div className="box"><Tracks timeline={t}/></div>}
  <details className={panel}><summary>Konsept, araştırma ve kaynaklar</summary>
        {idea && <><h3>{idea.englishTitle}</h3><p>{idea.openingHook}</p><p>{idea.mainAngle}</p><p>{idea.visualApproach}</p><p>{idea.finalReveal}</p></>}
        {p.researchSources.map(s=><a className="block text-accent underline" key={s.id} href={s.url} target="_blank" rel="noreferrer">{s.title}</a>)}
        {p.factualClaims.map(c=><p key={c.id}>{c.claim} · {c.confidenceLevel}</p>)}
      </details>
      {script && <section id="script" className={panel}><h2>Senaryo ve kurgu planı</h2>
        {p.status==="SCRIPT_REVIEW"?<ProductionForm id={p.id} intent="approve" title="Senaryoyu onayla"><textarea aria-label="İngilizce anlatım" name="narration" rows={7} className="w-full bg-bg p-2" defaultValue={script.versions[0]?.narrationText}/></ProductionForm>:<p>{script.versions[0]?.narrationText}</p>}
</section>}
      {(p.status==="VOICE_GENERATING" || p.status==="AUDIO_ANALYZING") && <section id="voice" className={panel}><ProductionForm id={p.id} intent="recording" title="Roger MP3 kaydını kullan"/><ProductionForm id={p.id} intent="voice" title="ElevenLabs ile seslendir"/><Link href="/dashboard/settings">Ses ve Voice ID ayarları</Link></section>}
      <section className={panel}><h2>Üretim geçmişi</h2>
        {p.renderJobs.map(j=><p key={j.id}><Badge value={j.status}/> · %{j.progress} {j.errorMessage}</p>)}
        {p.generatedVideos.map(v=><div key={v.id}><video playsInline preload="none" controls className="max-h-96" src={"/api/production/media/"+v.id}/><a href={"/api/production/media/"+v.id+"?download"}>MP4 indir</a></div>)}
        <p>Kaydedilen API maliyeti: {p.apiUsage.reduce((n,u)=>n+Number(u.costUsd),0).toFixed(4)} USD</p>
        {p.activityLogs.map(l=><p key={l.id}>{l.createdAt.toLocaleTimeString("tr-TR")} · {l.message}</p>)}</section>
</div></StylePicker>;
}



