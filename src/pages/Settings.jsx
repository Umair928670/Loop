import { useState } from "react";
import { useLoop } from "../context";
import { Avatar, Modal } from "../components/Common";
import { Cloud, Laptop, LogOut, Pencil, Settings2, ShieldCheck, UserRound, Waves } from "lucide-react";
import Edit from "../components/Edit";

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="card !rounded-2xl p-5 sm:p-6">
      <header className="mb-5 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fbece7] text-[#97372e]"><Icon size={20}/></span>
        <div><h2>{title}</h2><p className="mt-1 text-sm text-[#635a56]">{description}</p></div>
      </header>
      {children}
    </section>
  );
}

export default function Settings() {
  const { me, set, reduce, connected, exit } = useLoop();
  const [open, edit] = useState(false);
  const [confirm, ask] = useState(false);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  const exitLabel = connected ? "Sign out" : "Exit local demo";
  async function leave() {
    report(""); wait(true);
    try { await exit(); ask(false); }
    catch { report("Could not end this session. Please try again."); }
    finally { wait(false); }
  }
  return (
    <div className="grid gap-4 pb-4">
      <header className="relative isolate overflow-hidden rounded-[24px] bg-[#512720] px-6 py-8 text-white sm:px-8 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -bottom-28 -z-10 size-[270px] rounded-full border-[28px] border-[#743c2f] sm:right-0"/>
        <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[.14em] text-[#ffd7c7]"><Settings2 size={17}/> Your Loop</div>
        <h1 className="text-4xl tracking-[-.06em] sm:text-5xl">Settings</h1>
        <p className="mt-2 text-base text-[#ffece3]">Manage your profile, preferences, and session.</p>
      </header>
      <Section icon={UserRound} title="Profile" description="Manage how your profile looks in Loop.">
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#eee4df] bg-[#faf7f4] p-4">
          <Avatar u={me} size={54}/>
          <div className="min-w-0 flex-1 basis-32"><strong className="block break-words">{me.name}</strong><p className="mt-0.5 text-sm text-[#635a56]">{me.dept}</p></div>
          <button className="min-h-11 rounded-lg border border-[#e2cec3] bg-white px-3.5 text-sm font-bold text-[#862e25]" onClick={() => edit(true)}><Pencil size={16}/> Edit profile</button>
        </div>
      </Section>
      <Section icon={Waves} title="Accessibility" description="Choose how Loop’s interface moves.">
        <label className="relative flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#eee4df] px-4 py-3">
          <span><strong className="block text-sm">Reduce motion</strong><span className="mt-1 block text-sm text-[#635a56]">Tone down animations and transitions.</span></span>
          <input className="peer sr-only" type="checkbox" checked={!!reduce} onChange={(e)=>set({reduce:e.target.checked})}/>
          <span aria-hidden="true" className="!mt-0 h-7 w-12 shrink-0 rounded-full bg-[#776d68] p-1 transition-colors after:block after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-[#9d3228] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"/>
        </label>
      </Section>
      <Section icon={ShieldCheck} title="Session" description="See where your changes are saved.">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#eee4df] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">{connected?<Cloud size={20}/>:<Laptop size={20}/>}
            <div><strong className="text-sm">{connected ? "Signed-in workspace" : "Local demo"}</strong><p className="mt-1 text-sm text-[#635a56]">{connected ? "Changes are saved to your private Loop workspace." : "Changes stay in this browser."}</p></div>
          </div>
          <button className="min-h-11 rounded-lg border border-[#e2cec3] px-3.5 text-sm font-bold text-[#862e25]" onClick={()=>{report("");ask(true)}}><LogOut size={17}/> {exitLabel}</button>
        </div>
      </Section>
      {open && <Edit close={() => edit(false)} />}
      {confirm && <Modal title={`${exitLabel}?`} close={()=>{if(!busy)ask(false)}}>
        <p>{connected?"You can sign back in with your email and password.":"Your demo data will still be here when you return on this browser."}</p>
        {error&&<p role="alert">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button className="min-h-11 rounded-lg border border-[#e2cec3] px-4" disabled={busy} onClick={()=>ask(false)}>Cancel</button>
          <button className="min-h-11 rounded-lg bg-[#a63228] px-4 text-white hover:bg-[#86271f] hover:text-white" disabled={busy} onClick={leave}>{busy?"Please wait…":exitLabel}</button>
        </div>
      </Modal>}
    </div>
  );
}
