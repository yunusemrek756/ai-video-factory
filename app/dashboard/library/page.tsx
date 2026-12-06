import {stat} from "node:fs/promises";
import {mediaPath} from "@/lib/production/storage";
import {db} from "@/lib/db";
import {requireUser} from "@/lib/auth/current-user";
import {Shelf} from "./shelf";
export default async function Library(){
 const user=await requireUser();
 const rows=await db.generatedVideo.findMany({where:{project:{userId:user.id}},orderBy:{createdAt:"desc"},select:{id:true,filePath:true,projectId:true,durationSec:true,fileSizeBytes:true,createdAt:true,project:{select:{title:true,trendCandidate:{select:{sourceUrls:true}}}}}});
 return <Shelf rows={await Promise.all(rows.map(async v=>{
 let size=0;try{const info=await stat(mediaPath(v.filePath));if(info.isFile())size=info.size}catch{/* Eksik dosya kartta belirtilir. */}
 return {id:v.id,project:v.projectId,title:v.project.title,urls:v.project.trendCandidate?.sourceUrls??[],date:v.createdAt.toISOString(),duration:v.durationSec,size}}))}/>
}
