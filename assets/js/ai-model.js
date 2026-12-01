// User questions and vectors stay inside this worker. Only public model assets are fetched.
import {pipeline, env} from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
let encode, bank=[];
self.onmessage=async ({data})=>{
  try {
    if(data.type==='init') {
      encode=await pipeline('feature-extraction','Xenova/paraphrase-multilingual-MiniLM-L12-v2',{quantized:true});
      for(let i=0;i<data.samples.length;i+=8) {
        const group=data.samples.slice(i,i+8);
        const vectors=await encode(group.map((x)=>x.q),{pooling:'mean',normalize:true});
        vectors.tolist().forEach((vector,j)=>bank.push({id:group[j].id,vector}));
      }
      self.postMessage({type:'ready'});
    } else if(data.type==='question') {
      const query=(await encode(data.q,{pooling:'mean',normalize:true})).data;
      const scores=new Map();
      for(const {id,vector} of bank) {
        let score=0;
        for(let i=0;i<query.length;i++)score+=query[i]*vector[i];
        scores.set(id,Math.max(scores.get(id)||0,score));
      }
      const [first,second]=[...scores].sort((a,b)=>b[1]-a[1]);
      self.postMessage({type:'answer',req:data.req,id:first[1]>=.67 && first[1]-second[1]>.05 ? first[0] : null});
    }
  } catch {self.postMessage({type:'error'});}
};
