"use client"

import { useRef, useEffect, useState } from "react";
import { shuffle } from 'lodash'
import { GoogleGenAI } from "@google/genai";
import { useSearchParams } from 'next/navigation';

export default function Exercise() {
	const [xWords, setXWords] = useState<any[]>([])
	const [words, setWords] = useState<string>('')
	const [result, setResult] = useState<any[]>([])
	const [mistakes, setMistakes] = useState<any[]>([])
	const searchParams = useSearchParams();
	const inputRef = useRef<HTMLTextAreaElement>(null);
	const editableRef = useRef<HTMLTextAreaElement>(null);
	const [reveal, setReveal] = useState<boolean>(false)
	const [revealValue, setRevealValue] = useState<string>('')

	const set = searchParams.get('set');

	const highlightSelection = () => {
		const selection = window.getSelection();
		if (!selection || selection.rangeCount === 0) return;
		const range = selection.getRangeAt(0);
		// Pastikan selection ada di dalam div yang kita inginkan
		if (!editableRef.current?.contains(range.commonAncestorContainer)) return;
		// Ambil teks yang dipilih
		const selectedText = selection.toString();

		setMistakes([
			selectedText,
			...mistakes
		])

		navigator.clipboard.writeText(selectedText)

	};

	useEffect(() => {
		if (localStorage.getItem('words')) {
			const _words = shuffle(JSON.parse(localStorage.getItem('words') as string)[parseInt(set as string)])


			const r = _words.map(w => w.kanji).join('')
			setWords(r)
			setXWords(_words)
		}

		const div = editableRef.current;
		if (!div) return;

		// Event mouseup atau keyup saat selesai memblok teks
		const handleMouseUp = () => highlightSelection();
		const handleKeyUp = (e: KeyboardEvent) => {
			if (e.key === "Enter" || e.key === " " || e.key === "Backspace") {
				highlightSelection();
			}
		};

		document.addEventListener("mouseup", handleMouseUp);
		document.addEventListener("keyup", handleKeyUp);

	}, [])


	function parseMistake(r: any) {
		return r[0]?.kanji
	}

	function parse(r: any) {
		let result = ''
		r.forEach((w) => {
			if (result == '') {
				result = `${w.kanji} - ${w.hiragana} - ${w.mean}`
			}
			else {
				result = `${result}\n${w.kanji} - ${w.hiragana} - ${w.mean}`
			}
		})

		return result
	}

	function handleMistake(e: any) {
		const textarea = e.target;
		const start = textarea.selectionStart;
		const end = textarea.selectionEnd;

		if (start !== end) {
			const selected = textarea.value.substring(start, end)
			const [filter] = result.filter(w => w.kanji === selected)
			if (filter) setMistakes([filter])
			navigator.clipboard.writeText(selected)
		}
	}

	async function handleSelect(e) {
		const textarea = e.target;
		const start = textarea.selectionStart;
		const end = textarea.selectionEnd;

		if (start !== end) { // hanya jika ada teks yang diblok
			const selected = textarea.value.substring(start, end)
			const [filter] = xWords.filter(w => w.kanji === selected)

			if (filter) {
				setTimeout(() => {
					const filtered = xWords.filter(w => w.kanji != selected)
					const r = filtered.map(w => w.kanji).join('')
					setWords(r)

					setResult([
						filter,
						...result
					])

					setXWords(filtered)
					setTimeout(() => {
						setReveal(true) // kursor di awal						
						setRevealValue(`${filter.hiragana} - ${filter.kanji} - ${filter.mean}`)
					}, 501)

					// setReveal(true)
					// setRevealValue(`${filter.hiragana} - ${filter.kanji} - ${filter.mean}`)
					// setTimeout(() => setReveal(false), 501)
				}, 500)
			}
		}
	}

	useEffect(() => {
		if (reveal) {
			inputRef?.current?.setSelectionRange(0, 0)
		}
	}, [revealValue])

	return (
		<div className="bg-gray-200 h-screen flex flex-col justify-center items-center">
			<div className="flex flex-col gap-3 h-full w-full p-6">


				<div className="flex flex-row gap-3 h-full">
					<div className="p-6 bg-black h-full overflow-hidden w-1/2 border-2 border-black rounded-md h-1/2 flex flex-col gap-1">
						{
							reveal
								?
								<div className="bg-red-900 p-3 text-white rounded-md">
									{revealValue}
								</div>
								:
								<></>
						}
						<textarea ref={inputRef} onSelect={handleSelect} className="text-white order-2 outline-none p-3 rounded-md h-full w-full" defaultValue={words}></textarea>
					</div>
					<div className="w-1/2 p-6 bg-black h-full overflow-hidden border-2 border-black rounded-md h-1/2">
						<textarea readOnly onSelect={handleMistake} className="text-white order-2 outline-none p-3 rounded-md h-full w-full" value={parse(result)}></textarea>
					</div>
					<div className="flex flex-col justify-center items-center w-1/2 p-6 bg-white h-full overflow-hidden border-2 border-black rounded-md h-1/2 ">
						<p className="text-7xl">{parseMistake(mistakes)}</p>
					</div>
				</div>
			</div>
		</div>
	)
}