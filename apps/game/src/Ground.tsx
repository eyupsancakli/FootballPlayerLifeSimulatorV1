import { useEffect, useState } from "react";
type View = typeof import("./StadiumView.tsx");
function useGround() {
  const [view, setView] = useState<View>();
  useEffect(() => {
    let active = true;
    import("./StadiumView.tsx")
      .then((v) => {
        if (active) setView(v);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return view;
}
export function Ground(props: { id: number; name: string; cap: number }) {
  const view = useGround();
  return view ? <view.Ground {...props} expanded /> : null;
}
export function StadiumPanel(props: Parameters<View["StadiumPanel"]>[0]) {
  const view = useGround();
  return view ? (
    <view.StadiumPanel {...props} />
  ) : (
    <p>
      {props.c.std} · {props.c.cap}
    </p>
  );
}
