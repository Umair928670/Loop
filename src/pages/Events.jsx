import { useLoop, toggle } from "../context";
import { events } from "../data";
import { Button } from "../components/Common";

export default function Events() {
  const { going, set, guest } = useLoop();
  return (
    <div className="stack">
      <h1>Upcoming events</h1>
      {events.map((e) => (
        <section key={e.id} id={"event" + e.id} className="card pad stack">
          <img className="w-full h-48 rounded-xl object-cover" src={e.image} alt="" />
          <h2>{e.name}</h2>
          <p>
            {e.date} · {e.time} · {e.place}
          </p>
          {!guest && <Button className="primary" onClick={() => set({ going: toggle(going, e.id) })}>
            {going.includes(e.id) ? "Going · Cancel RSVP" : "I’m going"}
          </Button>}
        </section>
      ))}
    </div>
  );
}
