'use client';
import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import './graphic-lightbox.css';

type Props={title:string;images?:string[];imageTitles?:string[];initialIndex?:number;video?:string;poster?:string;fullDocument?:string;autoPlayVideo?:boolean;onClose:()=>void};
export const isVideoSource=(src:string)=>/\.(mp4|webm)(?:[?#].*)?$/i.test(src);

export default function GraphicLightbox({title,images=[],imageTitles,initialIndex=0,video,poster,fullDocument,autoPlayVideo=false,onClose}:Props){
 const dialog=useRef<HTMLDialogElement>(null);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const [index,setIndex]=useState(initialIndex);const [closing,setClosing]=useState(false);
 const move=(step:number)=>setIndex(current=>(current+step+images.length)%images.length);
 const close=()=>{if(closing)return;setClosing(true);const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;timer.current=setTimeout(onClose,reduced?0:180)};
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;const overflow=document.body.style.overflow;dialog.current?.showModal();document.body.style.overflow='hidden';return()=>{if(timer.current)clearTimeout(timer.current);document.body.style.overflow=overflow;previous?.focus()}},[]);
 const current=video??images[index];const currentTitle=imageTitles?.[index]??title;
 return createPortal(<dialog ref={dialog} className={`graphic-lightbox${closing?' is-closing':''}`} aria-labelledby="graphic-lightbox-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}} onKeyDown={e=>{if(e.target instanceof HTMLVideoElement)return;if(images.length>1&&e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(images.length>1&&e.key==='ArrowRight'){e.preventDefault();move(1)}}}>
  <div className="graphic-lightbox-panel"><header><div><span>PROJECT VIEW</span><h2 id="graphic-lightbox-title">{currentTitle}</h2></div><button type="button" onClick={close} aria-label="Close enlarged view" autoFocus><X size={22}/></button></header>
   <div className="graphic-lightbox-stage">{current&&isVideoSource(current)?<video key={current} src={current} poster={poster} controls autoPlay={autoPlayVideo} muted={autoPlayVideo} playsInline preload="metadata"/>:<img src={current} alt={`${currentTitle}${images.length>1?` — ${index+1} / ${images.length}`:''}`}/>}</div>
   <footer><span aria-live="polite">{images.length>1?`${index+1} / ${images.length}`:'VIEWING FULL WORK'}</span><div>{fullDocument&&<a href={fullDocument} download>Download PDF</a>}{images.length>1&&<><button type="button" onClick={()=>move(-1)} aria-label="Previous item"><ChevronLeft size={19}/></button><button type="button" onClick={()=>move(1)} aria-label="Next item"><ChevronRight size={19}/></button></>}</div></footer>
  </div>
 </dialog>,document.body);
}
