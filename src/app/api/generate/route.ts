import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { buildCrossword } from '@/lib/crosswordBuilder'
import type { WordClue, GenerateResponse } from '@/lib/types'

export async function POST(req: NextRequest) {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })
  try {
    const body = await req.json()
    const rawWords: string[] = body.words ?? []

    // Validate and clean the word list
    const words = rawWords
      .map((w: string) => w.trim())
      .filter((w: string) => w.length > 1)
      .filter((w: string, i: number, arr: string[]) => arr.indexOf(w) === i) // deduplicate
      .slice(0, 25)

    if (words.length < 3) {
      return NextResponse.json<GenerateResponse>({
        success: false,
        error: 'Ingresa al menos 3 palabras para generar el crucigrama.',
      }, { status: 400 })
    }

    // Generate Spanish clues with OpenAI
    const systemPrompt = `Eres un experto en lingüística española y creación de crucigramas educativos.
Tu tarea es generar definiciones o pistas en español para una lista de palabras.

Las pistas deben ser:
- Escritas completamente en español
- Apropiadas para estudiantes de nivel intermedio
- Breves (máximo 12 palabras por pista)
- Sin incluir la palabra misma ni derivados obvios de ella
- En estilo de definición de diccionario o descripción evocadora

Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, con esta estructura:
{
  "clues": [
    { "word": "PALABRA", "clue": "Definición aquí" }
  ]
}`

    const userPrompt = `Genera pistas en español para estas palabras:\n${words.map(w => w.toUpperCase()).join('\n')}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 1024,
      temperature: 0.7,
    })

    const content = completion.choices[0]?.message?.content ?? ''
    let wordClues: WordClue[]

    try {
      const parsed = JSON.parse(content)
      const rawClues: Array<{ word: string; clue: string }> = parsed.clues ?? []
      wordClues = rawClues.map(item => ({
        word: item.word,
        clue: item.clue,
      }))
    } catch {
      return NextResponse.json<GenerateResponse>({
        success: false,
        error: 'Error al procesar la respuesta de la IA. Intenta de nuevo.',
      }, { status: 500 })
    }

    if (wordClues.length === 0) {
      return NextResponse.json<GenerateResponse>({
        success: false,
        error: 'No se pudieron generar pistas. Intenta con otras palabras.',
      }, { status: 500 })
    }

    // Build the crossword layout
    const crossword = buildCrossword(wordClues)

    if (!crossword || crossword.acrossClues.length + crossword.downClues.length === 0) {
      return NextResponse.json<GenerateResponse>({
        success: false,
        error: 'No se pudo generar un crucigrama válido. Intenta con más palabras o palabras diferentes.',
      }, { status: 500 })
    }

    return NextResponse.json<GenerateResponse>({
      success: true,
      crossword,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.error('Generate error:', message)
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: `Error del servidor: ${message}`,
    }, { status: 500 })
  }
}
