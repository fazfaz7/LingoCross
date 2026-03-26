declare module 'crossword-layout-generator' {
  interface InputWord {
    answer: string
    clue: string
  }

  interface LayoutEntry {
    answer: string
    clue: string
    startx: number
    starty: number
    orientation: 'across' | 'down' | 'none'
    position: number
  }

  interface LayoutResult {
    table: unknown[][]
    result: LayoutEntry[]
    rows: number
    cols: number
    table_string: string
  }

  interface CrosswordLayoutGenerator {
    generateLayout(words: InputWord[]): LayoutResult
  }

  const generator: CrosswordLayoutGenerator
  export = generator
}
