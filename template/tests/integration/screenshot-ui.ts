import { setTimeout as delay } from "node:timers/promises";

type Target = { url: string; webSocketDebuggerUrl: string };
type Reply = { id?: number; result?: unknown; error?: { message: string } };
type Evaluation<T> = { result: { value: T }; exceptionDetails?: unknown };
type Bounds = { x: number; y: number; width: number; height: number };

export async function connect(port: string) {
  const targets = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json() as Target[];
  const target = targets.find(item => item.url.includes("workbench.html"));
  if (!target) throw new Error("Workbench DevTools target not found");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise<void>((resolve,reject) => {
    socket.addEventListener("open", () => resolve(), {once:true});
    socket.addEventListener("error", () => reject(new Error("DevTools connection failed")), {once:true});
  });
  let sequence = 0;
  const pending = new Map<number, (reply: Reply) => void>();
  socket.addEventListener("message", event => {
    const reply = JSON.parse(String(event.data)) as Reply;
    if (reply.id !== undefined) pending.get(reply.id)?.(reply);
  });
  async function send(method: string, params: Record<string, unknown> = {}): Promise<unknown> {
    const id = ++sequence;
    return new Promise((resolve,reject) => {
      const timer = setTimeout(() => {pending.delete(id);reject(new Error("DevTools timeout: " + method));},10000);
      pending.set(id, reply => {
        clearTimeout(timer);pending.delete(id);
        if (reply.error) reject(new Error(reply.error.message));else resolve(reply.result);
      });
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate<T>(expression: string): Promise<T> {
    const value = await send("Runtime.evaluate",{expression,returnByValue:true}) as Evaluation<T>;
    if(value.exceptionDetails) throw new Error("DevTools evaluation failed: "+expression);
    return value.result.value;
  }
  async function bounds(selector: string, text = "", exact = false): Promise<Bounds> {
    const match = exact ? "e.textContent.trim()==="+JSON.stringify(text)+" || e.getAttribute('aria-label')==="+JSON.stringify(text) : "(e.textContent+' '+(e.getAttribute('aria-label')||'')).includes("+JSON.stringify(text)+")";
    const expression = "((selector)=>{const walk=root=>[...root.querySelectorAll(selector),...Array.from(root.querySelectorAll('*')).flatMap(e=>e.shadowRoot?walk(e.shadowRoot):[])];return walk(document)} )("+JSON.stringify(selector)+").filter(e=>e.getBoundingClientRect().width>0 && e.getBoundingClientRect().height>0 && getComputedStyle(e).visibility!=='hidden').find(e=>"+match+")?.getBoundingClientRect().toJSON()";
    for(let i=0;i<30;i++){
      const found=await evaluate<Bounds|undefined>(expression);
      if(found)return found;
      await delay(300);
    }
    throw new Error("Visible element not found: "+selector+" "+text);
  }
  async function click(selector: string,text="",button:"left"|"right"="left",modifiers=0,offset?:{x:number;y:number}):Promise<void>{
    const b=await bounds(selector,text);
    const x=b.x+(offset?.x??b.width/2),y=b.y+(offset?.y??b.height/2);
    await send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
    await send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button,clickCount:1,modifiers});
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button,clickCount:1,modifiers});
  }
  async function hover(selector:string,text="",exact=false):Promise<void>{
    const b=await bounds(selector,text,exact);
    await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:b.x+b.width/2,y:b.y+b.height/2});
  }
  async function escape():Promise<void>{
    await send("Input.dispatchKeyEvent",{type:"rawKeyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
    await send("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  }
  async function clientPoint(selector:string,offset:{x:number;y:number}):Promise<string>{
    const b=await bounds(selector);
    const scale=await evaluate<number>("window.devicePixelRatio");
    return Math.round((b.x+offset.x)*scale)+","+Math.round((b.y+offset.y)*scale);
  }
  async function visibleLabels():Promise<string[]>{
    return evaluate<string[]>("(()=>{const walk=root=>[...root.querySelectorAll('.monaco-menu .action-item,.quick-input-widget .monaco-list-row,.part.sidebar .monaco-list-row'),...Array.from(root.querySelectorAll('*')).flatMap(e=>e.shadowRoot?walk(e.shadowRoot):[])];return walk(document)})().filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0).map(e=>e.textContent.trim()+' '+(e.getAttribute('aria-label')||'')).slice(0,40)");
  }
  async function keys(value:string):Promise<void>{
    const shift=value.startsWith("Shift+");
    const key=shift?value.slice(6):value;
    const vk=key==="F10"?121:key==="Enter"?13:key==="ArrowDown"?40:0;
    await send("Input.dispatchKeyEvent",{type:"rawKeyDown",key,code:key,windowsVirtualKeyCode:vk,modifiers:shift?8:0});
    await send("Input.dispatchKeyEvent",{type:"keyUp",key,code:key,windowsVirtualKeyCode:vk,modifiers:shift?8:0});
  }
  async function type(text:string):Promise<void>{await send("Input.insertText",{text});}
  async function drag(selector:string,source:string,target:string):Promise<void>{
    const a=await bounds(selector,source),b=await bounds(selector,target);
    const x=a.x+a.width/2,y=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height/2;
    await send("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});
    await send("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",buttons:1,clickCount:1});
    for(let step=1;step<=12;step++){
      await send("Input.dispatchMouseEvent",{type:"mouseMoved",x:x+(tx-x)*step/12,y:y+(ty-y)*step/12,button:"left",buttons:1});
      await delay(40);
    }
    await send("Input.dispatchMouseEvent",{type:"mouseReleased",x:tx,y:ty,button:"left",buttons:0,clickCount:1});
  }
  async function clientCenter(selector:string,text:string):Promise<string>{
    const b=await bounds(selector,text);
    const scale=await evaluate<number>("window.devicePixelRatio");
    return Math.round((b.x+b.width/2)*scale)+","+Math.round((b.y+b.height/2)*scale);
  }
  return {bounds,click,hover,escape,keys,clientPoint,clientCenter,visibleLabels,type,drag,close:()=>socket.close()};
}
