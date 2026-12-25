import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/features/admin/access";
export const metadata:Metadata={title:"Admin overview"};
export default async function AdminPage(){
 const {supabase,role}=await requireAdmin();
 const queries=await Promise.all([
  supabase.from("profiles").select("id",{count:"exact",head:true}),
  supabase.from("questions").select("id",{count:"exact",head:true}),
  supabase.from("questions").select("id",{count:"exact",head:true}).eq("status","published"),
  supabase.from("attempts").select("id",{count:"exact",head:true}),
  supabase.from("exam_templates").select("id",{count:"exact",head:true}).eq("is_active",true),
  supabase.from("question_reports").select("id",{count:"exact",head:true}).in("status",["open","reviewing"]),
  supabase.from("questions").select("id",{count:"exact",head:true}).in("status",["draft","in_review"])
 ]);
 const metrics=[["Students",queries[0].count??0],["Questions",queries[1].count??0],["Published",queries[2].count??0],["Exam attempts",queries[3].count??0],["Active mocks",queries[4].count??0],["Open reports",queries[5].count??0],["Drafts and reviews",queries[6].count??0]];
 const sections=[["/admin/users","Users","Search accounts, suspend access and manage recovery contacts."],["/admin/content","Question bank","Review drafts, approve and publish original questions."],["/admin/exams","Exams","Create mock templates and control availability."],["/admin/reports","Reports","Investigate learner reports and close resolved issues."],["/admin/settings","Administration","Manage staff roles and inspect audit history."]];
 return <div className="space-y-8"><header><p className="text-sm font-semibold text-primary">StudyFlect operations · {role}</p><h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Administration</h1><p className="mt-3 text-ink-muted">Live view of student activity, question quality and exam readiness.</p></header><section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{metrics.map(([label,value])=><div key={label} className="panel p-5"><p className="text-sm text-ink-muted">{label}</p><p className="numbers mt-2 text-3xl font-semibold text-ink">{Number(value).toLocaleString("en-NG")}</p></div>)}</section><section className="panel p-6"><h2 className="text-lg font-semibold text-ink">Admin workspace</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{sections.map(([href,title,description])=><Link key={href} href={href} className="rounded-2xl border border-black/[0.07] p-4 hover:bg-surface-muted"><p className="font-semibold text-ink">{title}</p><p className="mt-1 text-sm text-ink-muted">{description}</p></Link>)}</div></section></div>;
}
