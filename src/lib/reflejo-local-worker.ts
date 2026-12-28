// The model is loaded and executes inside a dedicated browser worker.
// No API calls carrying prompts or diary notes are made.
import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";
const handler=new WebWorkerMLCEngineHandler();
self.onmessage=(event:MessageEvent)=>handler.onmessage(event);
