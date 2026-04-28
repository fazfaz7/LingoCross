import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { buildCrossword } from '@/lib/crosswordBuilder'
import type { WordClue, GenerateResponse, Difficulty } from '@/lib/types'

const SYSTEM_PROMPTS: Record<Difficulty, string> = {
  basico: `Eres un experto en lingüística española y creación de crucigramas educativos para principiantes.
Tu tarea es generar pistas en español para una lista de palabras.

Las pistas deben ser:
- Escritas completamente en español
- Con vocabulario muy sencillo y cotidiano, apropiado para principiantes o niños
- Breves (máximo 10 palabras por pista)
- Sin incluir la palabra misma ni derivados obvios de ella
- Pueden ser una definición simple O una oración para completar con "______" donde va la palabra (elige el formato más natural para cada palabra)

Ejemplos de oraciones para completar: "Tomamos agua con un ______", "Vamos a clases en la ______"

Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, con esta estructura:
{
  "clues": [
    { "word": "PALABRA", "clue": "Pista aquí" }
  ]
}`,

  intermedio: `Eres un experto en lingüística española y creación de crucigramas educativos.
Tu tarea es generar pistas en español para una lista de palabras.

Las pistas deben ser:
- Escritas completamente en español
- Apropiadas para estudiantes de nivel intermedio
- Breves (máximo 12 palabras por pista)
- Sin incluir la palabra misma ni derivados obvios de ella
- Principalmente en estilo de definición de diccionario o descripción evocadora
- Ocasionalmente pueden ser una oración para completar con "______" si resulta más natural para la palabra

Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, con esta estructura:
{
  "clues": [
    { "word": "PALABRA", "clue": "Pista aquí" }
  ]
}`,

  avanzado: `Eres un experto en lingüística española y creación de crucigramas educativos para estudiantes avanzados.
Tu tarea es generar pistas sofisticadas en español para una lista de palabras.

Las pistas deben ser:
- Escritas completamente en español
- Con vocabulario rico, abstracto o literario, apropiado para estudiantes avanzados o hablantes nativos
- Pueden usar sinónimos poco comunes, referencias culturales, metáforas o descripciones conceptuales
- Breves (máximo 14 palabras por pista)
- Sin incluir la palabra misma ni derivados obvios de ella
- En estilo de diccionario académico, descripción filosófica o evocación poética

Responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, con esta estructura:
{
  "clues": [
    { "word": "PALABRA", "clue": "Pista aquí" }
  ]
}`,
}

export async function POST(req: NextRequest) {
  // Guard: API key must be present
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: 'Configuración incompleta: falta la clave de API de OpenAI.',
    }, { status: 500 })
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  // Guard: parse request body safely
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: 'Solicitud inválida.',
    }, { status: 400 })
  }

  // Guard: validate body shape
  if (!body || typeof body !== 'object' || !Array.isArray((body as Record<string, unknown>).words)) {
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: 'Formato de solicitud inválido.',
    }, { status: 400 })
  }

  const rawDifficulty = (body as { difficulty?: unknown }).difficulty
  const difficulty: Difficulty =
    rawDifficulty === 'basico' || rawDifficulty === 'avanzado' ? rawDifficulty : 'intermedio'

  const rawWords = (body as { words: unknown[] }).words

  // Clean and validate words
  const words = rawWords
    .filter((w): w is string => typeof w === 'string')
    .map(w => w.trim())
    .filter(w => w.length > 1 && w.length <= 15)
    .filter(w => /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s'-]+$/.test(w))  // letters (incl. Spanish), spaces, hyphens, apostrophes
    .map(w => w.split(/\s+/).join(''))                  // collapse internal spaces
    .filter((w, i, arr) => arr.indexOf(w) === i)        // deduplicate
    .slice(0, 25)

  if (words.length < 3) {
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: 'Se necesitan al menos 3 palabras válidas (máx. 15 letras cada una).',
    }, { status: 400 })
  }

  // Call OpenAI with a 30-second timeout
  let content = ''
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30_000)

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: SYSTEM_PROMPTS[difficulty],
        },
        {
          role: 'user',
          content: `Genera pistas en español para estas palabras:\n${words.map(w => w.toUpperCase()).join('\n')}`,
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 1024,
      temperature: 0.7,
    }, { signal: controller.signal })

    clearTimeout(timeout)

    if (!completion.choices || completion.choices.length === 0) {
      throw new Error('Respuesta vacía de la IA.')
    }
    content = completion.choices[0]?.message?.content ?? ''
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError'
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: isTimeout
        ? 'La IA tardó demasiado en responder. Intenta con menos palabras.'
        : 'Error al conectar con la IA. Verifica tu clave de API e intenta de nuevo.',
    }, { status: 500 })
  }

  // Parse AI response
  let wordClues: WordClue[]
  try {
    const parsed: unknown = JSON.parse(content)
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray((parsed as Record<string, unknown>).clues)
    ) {
      throw new Error('Estructura de respuesta inesperada.')
    }
    const rawClues = (parsed as { clues: unknown[] }).clues
    wordClues = rawClues
      .filter(
        (item): item is { word: string; clue: string } =>
          !!item &&
          typeof item === 'object' &&
          typeof (item as Record<string, unknown>).word === 'string' &&
          typeof (item as Record<string, unknown>).clue === 'string'
      )
      .map(item => ({ word: item.word, clue: item.clue }))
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

  // Build crossword layout
  const crossword = buildCrossword(wordClues)

  if (!crossword || crossword.acrossClues.length + crossword.downClues.length === 0) {
    return NextResponse.json<GenerateResponse>({
      success: false,
      error: 'No se pudo generar un crucigrama válido. Intenta con más palabras o palabras más variadas.',
    }, { status: 500 })
  }

  return NextResponse.json<GenerateResponse>({ success: true, crossword })
}
