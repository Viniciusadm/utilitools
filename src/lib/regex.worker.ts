import { runRegex, type RegexJob } from "@/lib/regex";

self.onmessage = (event: MessageEvent<RegexJob>) => {
  self.postMessage({ started: true });
  self.postMessage({ run: runRegex(event.data) });
};
