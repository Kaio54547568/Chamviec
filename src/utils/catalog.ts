import { useEffect, useState } from 'react';
import type { EnterpriseBatch } from '../types';
import { ENTERPRISE_PARTNERS } from '../data/enterprisePartners';
import { resolveApiUrl } from './apiBase';
export const enterpriseCatalog:EnterpriseBatch[]=[];
export const catalogState:{source:'database'|'bundled'|'unavailable'; loading:boolean}={source:'unavailable', loading:false};

const catalogListeners = new Set<() => void>();
let catalogVersion = 0;
let catalogSyncPromise: Promise<void> | null = null;

function notifyCatalogListeners() {
  catalogVersion += 1;
  catalogListeners.forEach((listener) => {
    try { listener(); } catch {}
  });
}

export function subscribeCatalog(listener: () => void) {
  catalogListeners.add(listener);
  return () => { catalogListeners.delete(listener); };
}

export function useCatalogVersion() {
  const [version, setVersion] = useState(catalogVersion);
  useEffect(() => {
    setVersion(catalogVersion);
    return subscribeCatalog(() => setVersion(catalogVersion));
  }, []);
  return version;
}

// Local catalogs are a versioned cache. If the database is available it supplies the current records.
export async function loadCatalog(){
 const readPage=async(page:number)=>{
  const response=await fetch(resolveApiUrl(`/api/account?action=catalog&page=${page}`),{signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error('Không tải được danh mục từ database.');
  const result=await response.json();if(!result.success||!Array.isArray(result.data)||result.page!==page||!Number.isSafeInteger(result.totalRecords)||result.totalRecords<0||result.pageSize!==500)throw new Error('Danh mục không hợp lệ.');return result;
 };
 const result=await readPage(0);
 const totalPages=Math.ceil((result.totalRecords ?? result.data.length)/(result.pageSize ?? 500));
 // Bound concurrent requests, and only replace the local cache after every page
 // succeeds. A failed page must never produce a silently incomplete catalog.
 for(let page=1;page<totalPages;page+=6){
  const pages=await Promise.all(Array.from({length:Math.min(6,totalPages-page)},(_,i)=>readPage(page+i)));
  result.data.push(...pages.flatMap(p=>p.data));
 }
 if(result.data.filter((r:any)=>r.kind!=='enterprise_batches').length!==result.totalRecords || new Set(result.data.map((r:any)=>`${r.kind}:${r.id}`)).size!==result.data.length)throw new Error('Danh mục thiếu hoặc trùng bản ghi.');
 if(!result.data.length)throw new Error('Database chưa có danh mục.');
 enterpriseCatalog.splice(0,enterpriseCatalog.length,...result.data.filter((r:any)=>r.kind==='enterprise_batches').map((r:any)=>r.data));
 const [careers,majors,admissions,tasks,videos,riasec,center]=await Promise.all([
  import('../data/careers'),import('../data/majors'),import('../data/admissions'),import('../data/tasks'),import('../data/videoStories'),import('../data/riasecQuestions'),import('../data/admissions2026')
 ]);
 const arrays:Record<string,any[]>={careers:careers.CAREERS_DATA,majors:majors.MAJORS_DATA,major_categories:majors.MAJOR_CATEGORIES,universities:admissions.UNIVERSITIES_DATA,admissions:admissions.ADMISSION_RECORDS,tasks:tasks.SIMULATION_TASKS,videos:videos.VIDEO_STORIES_DATA,riasec_questions:riasec.RIASEC_QUESTIONS,career_values:riasec.CAREER_VALUES_LIST,admission_tickers:center.ADMISSION_TICKER_2026,admission_regulations:center.MOET_REGULATIONS_2026,exam_libraries:center.OFFICIAL_EXAM_LIBRARIES,exam_sets:center.PRACTICE_EXAM_SETS};
 arrays.university_programs=admissions.UNIVERSITY_PROGRAMS;
 arrays.admission_coverage=admissions.ADMISSION_COVERAGE;
 Object.assign(riasec.RIASEC_INFO,Object.fromEntries(result.data.filter((r:any)=>r.kind==='riasec_info').map((r:any)=>[r.id,r.data])));
 const stats=result.data.find((r:any)=>r.kind==='exam_stats');if(stats)Object.assign(center.EXAM_TARGET_STATS,stats.data);
 for(const [kind,array] of Object.entries(arrays)){
  const records=result.data.filter((r:any)=>r.kind===kind).map((r:any)=>r.data);
  if(records.length){
   // Preserve locally added newer entries (e.g., Quantum careers/tasks) not yet synced to DB
   if(['careers','majors','tasks'].includes(kind)){
    const remoteIds=new Set(records.map((item:any)=>item?.id));
    const localExtras=array.filter((item:any)=>item?.id && !remoteIds.has(item.id));
    array.splice(0,array.length,...records,...localExtras);
   }else{
    array.splice(0,array.length,...records);
   }
  }
 }
 const partners=result.data.filter((r:any)=>r.kind==='enterprise_partners').map((r:any)=>r.data);
 if(partners.length)ENTERPRISE_PARTNERS.splice(0,ENTERPRISE_PARTNERS.length,...partners);
 catalogState.source='database';
 notifyCatalogListeners();
}

/** Non-blocking background sync so first paint is instant even during serverless/DB cold starts. */
export function startCatalogSync(loadFallback: () => Promise<void>) {
  if (catalogSyncPromise) return catalogSyncPromise;
  catalogState.loading = true;
  notifyCatalogListeners();
  catalogSyncPromise = loadCatalog()
    .catch(async () => {
      console.warn('Không tải được danh mục database; thử bản lưu tham khảo có ghi ngày.');
      try {
        await loadFallback();
        catalogState.source = 'bundled';
      } catch {
        catalogState.source = 'unavailable';
      }
    })
    .finally(() => {
      catalogState.loading = false;
      notifyCatalogListeners();
    });
  return catalogSyncPromise;
}
