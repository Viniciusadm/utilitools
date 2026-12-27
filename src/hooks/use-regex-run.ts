import { useEffect, useRef, useState } from "react";
import { runRegex, type RegexJob, type RegexRun } from "@/lib/regex";

const TIMEOUT_MS = 2000;

export function useRegexRun(job: RegexJob) {
  const key = JSON.stringify(job);
  const [initial] = useState(() => ({ key, run: runRegex(job), timedOut: false }));
  const [latest, setLatest] = useState(initial);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (key === initial.key) return;
    const worker = (workerRef.current ??= new Worker(new URL("../lib/regex.worker.ts", import.meta.url), {
      type: "module",
    }));
    let timer: number | undefined;
    let done = false;
    const stop = () => {
      worker.terminate();
      if (workerRef.current === worker) workerRef.current = null;
    };
    worker.onmessage = (event: MessageEvent<{ started?: boolean; run?: RegexRun }>) => {
      if (event.data.started) {
        timer = window.setTimeout(() => {
          done = true;
          stop();
          setLatest({ key, run: { text: JSON.parse(key).text, matches: [], replaced: "" }, timedOut: true });
        }, TIMEOUT_MS);
      } else if (event.data.run) {
        done = true;
        window.clearTimeout(timer);
        setLatest({ key, run: event.data.run, timedOut: false });
      }
    };
    worker.postMessage(JSON.parse(key));
    return () => {
      window.clearTimeout(timer);
      worker.onmessage = null;
      if (!done) stop();
    };
  }, [key, initial]);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    },
    [],
  );

  const current = key === initial.key ? initial : latest;
  return { ...current.run, timedOut: current.timedOut && current.key === key };
}
