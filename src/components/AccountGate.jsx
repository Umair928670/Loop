import {useEffect,useState} from 'react';
import {auth,cloud} from '../lib/cloud';
import Provider, {createInitialState, GuestProvider} from '../context';
import {users, notices} from '../data';
import { ArrowRight, Compass, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, MapPin } from 'lucide-react';

function LoopMark(){
 return <div className="inline-flex items-center gap-2.5 text-[30px] font-extrabold leading-none tracking-[-0.075em]">
   <span className="grid size-10 place-items-center rounded-[13px] bg-[#fceae6] text-[#9f3027]">
     <svg aria-hidden="true" viewBox="0 0 44 32" width="28" height="22" fill="none">
       <path d="M22 16C17 8 13 6 9 7a9 9 0 1 0 6 16c5-4 9-13 15-15a9 9 0 1 1-1 16c-2-1-5-4-7-8Z" stroke="currentColor" strokeLinecap="round" strokeWidth="4"/>
     </svg>
   </span>Loop<span className="-ml-2 text-[#ab382d]">.</span>
 </div>;
}
function Panel({children}){
 return <main className="mx-auto grid min-h-dvh w-full max-w-md content-center px-5 py-10">
   <section className="card pad stack"><LoopMark/>{children}</section>
 </main>;
}
async function signOut(){
 const {error}=await auth.auth.signOut();
 if(error)throw error;
}
function AccountForm({enterGuest}){
 const [signup,mode]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[status,report]=useState(''),[busy,wait]=useState(false);
 const [visible,show]=useState(false),[failed,setFailed]=useState(false);
 function switchMode(next){mode(next);show(false);setPassword('');report('');setFailed(false);}
 async function submit(e){
   e.preventDefault();wait(true);report('');setFailed(false);
   try{
     const result=signup?await auth.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin}}):await auth.auth.signInWithPassword({email:email.trim(),password});
     if(result.error)throw result.error;
     if(signup&&!result.data.session)report('Check your inbox for a confirmation link, then sign in.');
   }catch(error){setFailed(true);report(error.message||'Could not sign in. Try again.')}finally{wait(false)}
 }
 return <main className="grid min-h-dvh bg-[#f7f5f1] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]">
   <section className="flex min-w-0 flex-col px-6 py-7 sm:px-12 lg:px-[9%] lg:py-10">
     <header className="flex flex-wrap items-center justify-between gap-4">
       <LoopMark/>
       <span className="inline-flex items-center gap-2 rounded-full border border-[#e8dbd2] bg-white px-3.5 py-2 text-sm font-semibold text-[#613a30]"><GraduationCap size={17}/> CUST Islamabad</span>
     </header>
     <div className="mx-auto flex w-full max-w-[433px] flex-1 flex-col justify-center py-10 lg:py-12">
       <p className="flex items-center gap-3 text-sm font-bold uppercase tracking-[0.15em] text-[#8e3128]"><span className="h-px w-6 bg-current"/> Campus social network</p>
       <h1 className="mt-4 text-[clamp(2.25rem,5.2vw,4rem)] leading-[.98] tracking-[-.072em] text-[#251a17]">{signup?'Find your people.':'Welcome back.'}</h1>
       <p className="mt-4 text-base leading-relaxed text-[#63534b]">{signup?'Create an account to start sharing and connecting with your campus.':'Sign in to see what’s happening at CUST and pick up where you left off.'}</p>
       <div className="mt-7 grid grid-cols-2 gap-1 rounded-xl bg-[#ebe5df] p-1" aria-label="Account mode">
         {[['Sign in',false],['Create account',true]].map(([label,value])=><button key={label} type="button" aria-pressed={signup===value} disabled={busy} onClick={()=>switchMode(value)} className={`min-h-11 rounded-lg text-sm font-bold ${signup===value?'bg-white text-[#802820] shadow-sm':'text-[#584b44]'}`}>{label}</button>)}
       </div>
       <form className="mt-6 grid gap-4" onSubmit={submit}>
         <div>
           <label className="mb-2 block text-sm font-bold" htmlFor="loop-email">Email address</label>
           <div className="relative"><Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#765e54]" size={19}/>
            <input id="loop-email" className="min-h-12 !border-[#dbd1c8] !pl-11" autoComplete="email" type="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></div>
         </div>
         <div>
           <label className="mb-2 block text-sm font-bold" htmlFor="loop-password">Password</label>
           <div className="relative"><LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#765e54]" size={19}/>
             <input id="loop-password" className="min-h-12 !border-[#dbd1c8] !pr-14 !pl-11" type={visible?'text':'password'} autoComplete={signup?'new-password':'current-password'} required minLength={signup?8:1} placeholder={signup?'At least 8 characters':'Enter your password'} value={password} onChange={e=>setPassword(e.target.value)}/>
             <button type="button" className="absolute right-1 top-1/2 size-11 -translate-y-1/2 rounded-lg text-[#644b42]" aria-label={visible?'Hide password':'Show password'} onClick={()=>show(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button>
           </div>
         </div>
         {status&&<p className="rounded-lg bg-[#f3e7dc] p-3 text-sm text-[#653226]" role={failed?'alert':'status'}>{status}</p>}
         <button className="mt-1 min-h-12 rounded-xl bg-[#a63228] px-4 font-bold text-white hover:bg-[#86271f] hover:text-white" disabled={busy}>{busy?'Please wait…':signup?'Create my account':'Sign in to Loop'} {!busy&&<ArrowRight size={18}/>}</button>
       </form>
       <div className="mt-6 grid gap-2 border-t border-[#dfd5cd] pt-5">
         <button type="button" disabled={busy} onClick={enterGuest} className="min-h-12 rounded-xl border border-[#dacec5] bg-white text-sm font-bold text-[#653226] hover:bg-[#f9ede8]"><Compass size={18}/> Continue as guest</button>
         <p className="text-center text-sm text-[#63534b]">Browse sample campus content without an account.</p>
       </div>
     </div>
     <footer className="text-sm text-[#63534b]">Loop · Capital University of Science and Technology</footer>
   </section>
   <section className="relative m-4 hidden min-w-0 overflow-hidden rounded-[34px] bg-[#422822] lg:block" aria-label="Campus life">
     <img className="absolute inset-0 size-full object-cover object-[54%_center]" src="/campus.jpg" alt="Students crossing the CUST campus at golden hour"/>
     <div className="absolute inset-0 bg-gradient-to-t from-[#24120e] via-[#24120e66] to-[#24120e44]"/>
     <div className="relative flex h-full min-h-[630px] flex-col justify-between p-[8%] text-white">
       <span className="flex w-fit items-center gap-2 rounded-full border border-white/50 bg-[#23100eaa] px-4 py-2 text-sm font-semibold"><MapPin size={16}/> Islamabad, Pakistan</span>
       <div className="max-w-[530px]">
         <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[#ffd7c7]">The campus, closer.</p>
         <p className="text-[clamp(3rem,5.3vw,6rem)] font-extrabold leading-[.94] tracking-[-.075em]">Your Campus.<br/>Your Community.<br/><span className="text-[#ffb3a0]">Your Loop.</span></p>
         <p className="mt-6 max-w-sm text-base leading-relaxed text-[#ffefe8]">From the first lecture to the last light on campus, stay connected to the moments in between.</p>
       </div>
     </div>
   </section>
 </main>;
}
function CloudAccount({children, owner}){
 const [result,update]=useState(null),[error,report]=useState(''),[attempt,retry]=useState(0);
 useEffect(()=>{
   const controller=new AbortController();report('');update(null);
   async function start(){
     let data=await (await cloud('workspace',{signal:controller.signal,owner})).json();
     if(!data.state){
       const starter=createInitialState(false);
       starter.me={...starter.me,name:'Campus student',bio:'',interests:''};
       starter.people=users.slice(1);starter.notices=notices;
       try {
         const saved=await (await cloud('workspace',{method:'PUT',body:{state:starter,revision:0},signal:controller.signal,owner})).json();
         data={state:starter,revision:saved.revision};
       } catch(error){
         data=await (await cloud('workspace',{signal:controller.signal,owner})).json();
         if(!data.state)throw error;
       }
     }
     if(!controller.signal.aborted)update(data);
   }
   start().catch(e=>{if(!controller.signal.aborted)report(e.message)});
   return ()=>controller.abort();
 },[attempt,owner]);
 if(!result)return <Panel>{error?<><p role="alert">{error}</p><button className="primary" onClick={()=>retry(attempt+1)}>Retry</button></>:<p role="status">Loading your Loop account…</p>}<button className="min-h-11" onClick={()=>auth.auth.signOut()}>Sign out</button></Panel>;
 return <Provider initialCloud={result} owner={owner} exit={signOut}>{children}</Provider>;
}
export default function AccountGate({children}){
 const [session,sessionChanged]=useState(undefined);
 const [guest,showGuest]=useState(false);
 useEffect(()=>{
   const {data:{subscription}}=auth.auth.onAuthStateChange((_,next)=>{
     sessionChanged(next);
     if(next)showGuest(false);
   });
   return ()=>subscription.unsubscribe();
 },[]);
 if(session===undefined)return <Panel><p role="status">Checking your session…</p></Panel>;
 if(session)return <CloudAccount key={session.user.id} owner={session.user.id}>{children}</CloudAccount>;
 if(guest)return <GuestProvider exit={()=>showGuest(false)}>{children}</GuestProvider>;
 return <AccountForm enterGuest={()=>showGuest(true)}/>;
}
