"use server";
import { revalidatePath } from "next/cache";
import { createAdminSupabase,getCurrentUser } from "@/lib/supabase/server";
export async function createExamCycleAction(fd:FormData){
 const user=await getCurrentUser();if(!user)throw new Error("Sign in required.");
 const supabase=createAdminSupabase();
 const {data:roles,error:roleError}=await supabase.from("admin_roles").select("role").eq("user_id",user.id);
 if(roleError||!(roles??[]).some(r=>r.role==="admin"))throw new Error("Administrator access required.");
 const board=String(fd.get("board_id")??""),year=Number(fd.get("year")),status=String(fd.get("status")??"planned");
 const starts=String(fd.get("starts_on")??"")||null,ends=String(fd.get("ends_on")??"")||null;
 if(!board||!Number.isInteger(year)||year<2010||year>2100||!["planned","open","closed"].includes(status)||(starts&&ends&&starts>ends))throw new Error("Check the exam cycle details.");
 const {data,error}=await supabase.from("exam_cycles").insert({board_id:board,year,status,starts_on:starts,ends_on:ends}).select("id").single();
 if(error)throw new Error(error.message);
 const {error:logError}=await supabase.from("admin_audit_logs").insert({actor_id:user.id,action:"exam_cycle.created",entity_type:"exam_cycle",entity_id:data.id,metadata:{year,status,board_id:board}});
 if(logError)throw new Error("Cycle created but audit logging failed: "+logError.message);
 revalidatePath("/admin/exams");
}
