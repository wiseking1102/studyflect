import type { Metadata } from "next";
import { requireAdmin } from "@/features/admin/access";
import { setQuestionStatusAction } from "../actions";
export const metadata:Metadata={title:"Question bank"};
export default async function AdminContentPage(){
 const {supabase,role}=await requireAdmin();
 const [{data:questions},{data:subjects}]=await Promise.all([
  supabase.from("questions").select("id,status,created_at,subject_id,current_version_id,is_sample").order("created_at",{ascending:false}).limit(100),
  supabase.from("subject_catalogue").select("id,name")
 ]);
 const ids=(questions??[]).map(q=>q.current_version_id).filter((id):id is string=>Boolean(id));
 const [{data:versions},{data:options}]=await Promise.all([
  ids.length?supabase.from("question_versions").select("id,stem,difficulty,exam_year,explanation").in("id",ids):Promise.resolve({data:[]}),
  ids.length?supabase.from("question_options").select("version_id,label,text").in("version_id",ids).order("sort_order"):Promise.resolve({data:[]})
 ]);
 const subjectMap=new Map((subjects??[]).map(s=>[s.id,s.name])),versionMap=new Map((versions??[]).map(v=>[v.id,v]));
 const optionMap=new Map<string,typeof options>();for(const o of options??[])optionMap.set(o.version_id,[...(optionMap.get(o.version_id)??[]),o]);
 const states:Record<string,string[]>={admin:["draft","in_review","approved","published","retired"],reviewer:["in_review","approved","retired"],editor:["draft","in_review"]};
 return <div className="space-y-7"><header><p className="text-sm font-semibold text-primary">Academic content</p><h1 className="mt-1 text-3xl font-semibold text-ink">Question bank</h1><p className="mt-3 text-ink-muted">Inspect current versions and move questions through the publishing workflow.</p></header><div className="panel overflow-hidden"><ul className="divide-y divide-black/[0.07]">{(questions??[]).map(q=>{const v=q.current_version_id?versionMap.get(q.current_version_id):null,choices=q.current_version_id?optionMap.get(q.current_version_id)??[]:[];return <li key={q.id} className="space-y-3 p-5"><div className="flex flex-wrap justify-between gap-2 text-xs text-ink-muted"><span>{subjectMap.get(q.subject_id)??"Unassigned"} · {q.is_sample?"Sample":"Original"} · {q.status}</span><span>{v?.exam_year??"No year"} · Difficulty {v?.difficulty??"—"}/5</span></div><p className="text-sm leading-relaxed text-ink">{v?.stem??"Question has no current version."}</p>{choices.length?<ul className="grid gap-1 text-xs text-ink-muted sm:grid-cols-2">{choices.map(c=><li key={c.label}>{c.label}. {c.text}</li>)}</ul>:null}{v?.explanation?<details className="text-sm text-ink-muted"><summary className="cursor-pointer font-medium">View explanation</summary><p className="mt-2">{v.explanation}</p></details>:null}<form action={setQuestionStatusAction} className="flex flex-wrap gap-2"><input type="hidden" name="question_id" value={q.id}/><select name="status" defaultValue={q.status} className="min-h-10 rounded-lg border border-black/10 bg-white px-3 text-sm text-ink">{(states[role]??[]).map(s=><option key={s} value={s}>{s.replace("_"," ")}</option>)}</select><button className="min-h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white">Update status</button></form></li>})}{(questions??[]).length===0?<li className="p-6 text-sm text-ink-muted">No questions found.</li>:null}</ul></div><p className="text-xs text-ink-muted">Editors can draft and submit for review. Reviewers can approve or retire. Only administrators can publish.</p></div>;
}
