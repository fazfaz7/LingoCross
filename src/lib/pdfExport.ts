export async function exportToPDF(element: HTMLElement, filename = 'crucigrama') {
  const html2canvas = (await import('html2canvas')).default
  const { jsPDF } = await import('jspdf')

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })

  // Guard: canvas must have valid dimensions
  if (!canvas || canvas.width === 0 || canvas.height === 0) {
    throw new Error('No se pudo capturar el contenido para el PDF.')
  }

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const pageWidth = 210
  const pageHeight = 297
  const margin = 15
  const contentWidth = pageWidth - margin * 2
  const maxContentHeight = pageHeight - margin * 2

  // canvas captured at scale:2 → actual pixel size is canvas.width / 2
  const actualWidth = canvas.width / 2
  const actualHeight = canvas.height / 2
  const ratio = contentWidth / actualWidth
  const imgHeight = actualHeight * ratio

  if (imgHeight <= maxContentHeight) {
    // Fits on one page
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, margin, contentWidth, imgHeight)
  } else {
    // Multi-page: slice canvas into page-height chunks
    const pageCtx2d = document.createElement('canvas')
    const ctx = pageCtx2d.getContext('2d')
    if (!ctx) throw new Error('No se pudo crear el contexto de canvas.')

    const pageHeightPx = Math.floor((maxContentHeight / ratio) * 2) // in scale:2 pixels
    let yOffset = 0
    let page = 0

    while (yOffset < canvas.height) {
      const sliceHeight = Math.min(pageHeightPx, canvas.height - yOffset)
      if (sliceHeight <= 0) break

      pageCtx2d.width = canvas.width
      pageCtx2d.height = sliceHeight
      ctx.clearRect(0, 0, pageCtx2d.width, sliceHeight)
      ctx.drawImage(canvas, 0, yOffset, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight)

      const sliceImgHeight = (sliceHeight / 2) * ratio
      if (page > 0) pdf.addPage()
      pdf.addImage(pageCtx2d.toDataURL('image/png'), 'PNG', margin, margin, contentWidth, sliceImgHeight)

      yOffset += sliceHeight
      page++
    }
  }

  pdf.save(`${filename}-${Date.now()}.pdf`)
}
