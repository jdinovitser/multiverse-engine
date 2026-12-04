import { useCallback,useEffect,useState,useSyncExternalStore } from 'react';
import { browserSpeechEnvironment,SpeechController } from '../lib/storyteller/speech-controller';
import type { Story } from '../lib/storyteller/story';

/** Entirely browser-side. No fetch, media files, services, or backend writes. */
export function useNarration(story:Story|null){
  const [controller]=useState(()=>new SpeechController(browserSpeechEnvironment()));
  const state=useSyncExternalStore(controller.subscribe,controller.getSnapshot,controller.getSnapshot);
  useEffect(()=>{controller.connect();return controller.disconnect;},[controller]);
  useEffect(()=>{controller.setStory(story);return controller.stop;},[controller,story]);
  useEffect(()=>{
    const hidden=()=>{if(document.visibilityState==='hidden')controller.interrupt('Narration stopped while this page was hidden. Press Play to continue this passage.');};
    const leave=()=>controller.stop();
    document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',leave);
    return ()=>{document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',leave);};
  },[controller]);
  const play=useCallback(()=>controller.play(),[controller]);
  const pause=useCallback(()=>controller.pause(),[controller]);
  const resume=useCallback(()=>controller.resume(),[controller]);
  const restart=useCallback(()=>controller.restart(),[controller]);
  const stop=useCallback(()=>controller.stop(),[controller]);
  return {state,play,pause,resume,restart,stop};
}
