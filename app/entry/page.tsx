"use client"

import { GoogleGenAI } from "@google/genai";
import { words } from "lodash";
import { useRef, useState } from "react";
import { text } from "stream/consumers";

export default function Entry(){
	const ai = new GoogleGenAI({apiKey:'AIzaSyBzYg_jjltXBQYxuB1aXVR7ECgz2IL8tlk'});
	const [raw,setRaw] = useState<string>('')
  const [result,setResult] = useState<string>('')
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  function test(){
      const lines = textareaRef.current.value.split("\n");
      const cleanedLines = lines.filter(line => line !== "");
      textareaRef.current.value = cleanedLines.join("\n");

    textareaRef.current.value.split("\n").forEach((w) => {
      if(localStorage.getItem("words")){
        var [kanji,hiragana,mean] = w.split('–')
        var words = JSON.parse(localStorage.getItem("words") as string)
        localStorage.setItem("words",JSON.stringify(
          [...words,{
            kanji:kanji.replace(/\s+/g, ""),
            hiragana:hiragana.replace(/\s+/g, ""),
            mean
          }
        ]
        ))
      }
      else{
        var [kanji,hiragana,mean] = w.split('–')
        var word = {
          kanji:kanji.replace(/\s+/g, ""),
          hiragana:hiragana.replace(/\s+/g, ""),
          mean
        }
        localStorage.setItem("words",JSON.stringify([word]))
      }
    })
  }
  return (
    <>
      <div className="h-120 flex flex-col gap-3 p-3 m-3 border-2 border-black rounded-md">
        <textarea ref={textareaRef} className="h-full w-full border-2 border-black rounded-md p-3" placeholder="raw words here">
        </textarea>
        <button onClick={test} className="p-3 rounded-md bg-black text-white">
            test
        </button>
      </div>
    </>
  )
}