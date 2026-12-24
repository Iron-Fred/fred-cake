const MAX_INPUT_BYTES=60_000_000;
const MAX_JPEG_BYTES=1_800_000;
function loadImage(blob:Blob):Promise<HTMLImageElement>{
 const url=URL.createObjectURL(blob);
 return new Promise((resolve,reject)=>{
  const img=new Image();
  const finish=()=>{clearTimeout(timer);URL.revokeObjectURL(url)};
  const timer=setTimeout(()=>{img.onload=null;img.onerror=null;img.src='';finish();reject(Error('Lecture trop longue.'))},20000);
  img.onload=()=>{finish();resolve(img)};
  img.onerror=()=>{finish();reject(Error('Format non lisible.'))};
  img.src=url;
 });
}
function encode(canvas:HTMLCanvasElement,quality:number):Promise<Blob>{
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/jpeg'?resolve(b):reject(Error('Impossible de convertir la photo.')),'image/jpeg',quality));
}
export async function toJpeg(file:File):Promise<Blob>{
 if(!file.size)throw Error('Le fichier est vide ou indisponible. Téléchargez-le d’abord sur votre Mac.');
 if(file.size>MAX_INPUT_BYTES)throw Error('Choisissez une photo de moins de 60 Mo.');
 // Try the native decoder first (including HEIC on supported Apple browsers).
 // On other browsers, decode HEIC/HEIF locally rather than sending the original.
 let img:HTMLImageElement;
 try{
  img=await loadImage(file);
 }catch{
  try{
   const {isHeic,heicTo}=await import('heic-to/csp');
   if(!await isHeic(file))throw Error('Format non reconnu.');
   const converted=await heicTo({blob:file,type:'image/jpeg',quality:0.92});
   img=await loadImage(converted);
  }catch{
   throw Error('Impossible de lire cette image. Vérifiez qu’elle est bien téléchargée sur votre Mac, ou exportez-la en JPEG depuis Photos ou Aperçu.');
  }
 }
 if(!img.naturalWidth||!img.naturalHeight)throw Error('Image vide ou endommagée.');
 const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
 const canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
 canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Impossible de préparer la photo.');
 try{
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
  for(const quality of [.88,.78,.65,.5]){
   const jpeg=await encode(canvas,quality);
   if(jpeg.size<=MAX_JPEG_BYTES)return jpeg;
  }
  throw Error('Cette photo est trop volumineuse après compression. Essayez une version plus petite.');
 }finally{canvas.width=0;canvas.height=0;img.src='';}
}
export const photoAccept='image/*,.heic,.heif,.HEIC,.HEIF,.jpg,.jpeg,.png,.webp';
export function photoError(file:File,error:unknown){
 return file.name+' : '+(error instanceof Error?error.message:'Impossible de lire la photo.');
}
export async function readUploadResponse<T>(response:Response):Promise<T>{
 if(response.status===401||response.status===403)throw Error('Votre session a expiré. Reconnectez-vous à l’administration.');
 const data=await response.json().catch(()=>null) as {error?:string}|null;
 if(!response.ok||!data)throw Error(data?.error||'Le serveur n’a pas pu recevoir les photos. Réessayez.');
 return data as T;
}
