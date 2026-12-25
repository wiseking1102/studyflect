"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/admin/access";
export async function createQuestionAction(fd:FormData){
 const {user,supabase}=await requireAdmin(["admin","editor"]);
 const subject=String(fd.get("subject_id")??"");
 const stem=String(fd.get("stem")??"").trim();
 const explanation=String(fd.get("explanation")??"").trim();
 const revision=String(fd.get("revision_task")??"").trim();
 const correct=String(fd.get("correct_option")??"");
 const difficulty=Number(fd.get("difficulty"));
 const yearValue=String(fd.get("exam_year")??"").trim();
 const year=yearValue?Number(yearValue):null;
 const labels=["A","B","C","D"];
 const options=labels.map(label=>({label,text:String(fd.get("option_"+label.toLowerCase())??"").trim()}));
 if(!subject||stem.length<10||explanation.length<5||revision.length<3||!labels.includes(correct)||!Number.isInteger(difficulty)||difficulty<1||difficulty>5||(year!==null&&(!Number.isInteger(year)||year<2010||year>2100))||options.some(o=>!o.text))throw new Error("Complete all question fields with valid values.");
 const {data:subjectRow,error:subjectError}=await supabase.from("subject_catalogue").select("id").eq("id",subject).single();
 if(subjectError||!subjectRow)throw new Error("Choose a valid subject.");
 const {data:question,error:questionError}=await supabase.from("questions").insert({subject_id:subject,status:"draft",is_sample:true,created_by:user.id}).select("id").single();
 if(questionError||!question)throw new Error(questionError?.message??"Could not create question.");
 const {data:version,error:versionError}=await supabase.from("question_versions").insert({question_id:question.id,version_number:1,stem,difficulty,explanation,revision_task:revision,is_sample:true,created_by:user.id,exam_year:year,content_type:"original_practice"}).select("id").single();
 if(versionError||!version){await supabase.from("questions").delete().eq("id",question.id);throw new Error(versionError?.message??"Could not create question version.");}
 const {error:optionError}=await supabase.from("question_options").insert(options.map((o,index)=>({version_id:version.id,label:o.label,text:o.text,sort_order:index})));
 if(optionError){await supabase.from("questions").delete().eq("id",question.id);throw new Error(optionError.message);}
 const {error:keyError}=await supabase.from("answer_keys").insert({version_id:version.id,correct_option:correct,rationale_summary:explanation});
 if(keyError){await supabase.from("questions").delete().eq("id",question.id);throw new Error(keyError.message);}
 const {error:updateError}=await supabase.from("questions").update({current_version_id:version.id}).eq("id",question.id);
 if(updateError){await supabase.from("questions").delete().eq("id",question.id);throw new Error(updateError.message);}
 const {error:auditError}=await supabase.from("admin_audit_logs").insert({actor_id:user.id,action:"question.created",entity_type:"question",entity_id:question.id,metadata:{subject_id:subject,difficulty,exam_year:year,status:"draft"}});
 if(auditError)throw new Error("Question created but audit logging failed: "+auditError.message);
 revalidatePath("/admin/content");
}
