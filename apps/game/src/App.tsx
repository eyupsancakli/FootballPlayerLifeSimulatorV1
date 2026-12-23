import { createCareer, type Career } from "@fpls/simulator";
import { useState, type FormEvent } from "react";
import { loadCareer, saveCareer } from "./save.ts";

export function App() {
  const [career, setCareer] = useState(loadCareer);
  const [saved, setSaved] = useState(true);
  const [name, setName] = useState("");

  function update(next: Career | null) {
    setCareer(next);
    setSaved(saveCareer(next));
  }

  function start(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) update(createCareer(name));
  }

  return (
    <main>
      <h1>Football Player Life Simulator</h1>
      {career ? (
        <section>
          <h2>{career.playerName}</h2>
          <p>Your player is ready. The first season is still being built.</p>
          {!saved && <p role="alert">This browser is blocking saves, so your player will be lost when you close the game.</p>}
          <button type="button" className="quiet" onClick={() => update(null)}>
            Delete player and start again
          </button>
        </section>
      ) : (
        <form onSubmit={start}>
          <label htmlFor="name">Player name</label>
          <input id="name" value={name} maxLength={40} autoComplete="off" required onChange={(e) => setName(e.target.value)} />
          <button type="submit">Start career</button>
        </form>
      )}
    </main>
  );
}
