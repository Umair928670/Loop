import { useState } from "react";
import { useLoop } from "../context";
import { departments } from "../data";
import { Modal } from "../components/Common";

export default function Edit({ close }) {
  const { me, set } = useLoop();
  const [form, update] = useState(me);
  const field = (k) => ({
    value: form[k],
    onChange: (e) => update({ ...form, [k]: e.target.value }),
  });
  return (
    <Modal title="Edit profile" close={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (form.name.trim()) {
            set({ me: { ...form, name: form.name.trim(), sem: Number(form.sem) } });
            close();
          }
        }}
      >
        <label>
          Full name
          <input required maxLength={40} {...field("name")} />
        </label>
        <label>
          Department
          <select {...field("dept")}>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          Semester
          <input type="number" min="1" max="8" required {...field("sem")} />
        </label>
        <label>
          Bio
          <textarea maxLength={240} {...field("bio")} />
        </label>
        <label>
          Interests
          <input maxLength={120} {...field("interests")} />
        </label>
        <button disabled={!form.name.trim()} className="primary">
          Save changes
        </button>
      </form>
    </Modal>
  );
}
