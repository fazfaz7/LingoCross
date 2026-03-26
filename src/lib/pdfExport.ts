export async function exportToPDF(element: HTMLElement, filename = 'crucigrama') {
  // Dynamic imports to avoid SSR issues
  const html2canvas = (await import('html2canvas')).default
  const { jsPDF } = await import('jspdf')

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  })

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const pageWidth = 210
  const margin = 15
  const contentWidth = pageWidth - margin * 2

  // canvas was captured at scale:2, so actual pixel width = canvas.width / 2
  const ratio = contentWidth / (canvas.width / 2)
  const imgHeight = (canvas.height / 2) * ratio

  const pageHeight = 297
  const maxImgHeight = pageHeight - margin * 2

  if (imgHeight <= maxImgHeight) {
    // Fits on one page
    pdf.addImage(
      canvas.toDataURL('image/png'),
      'PNG',
      margin,
      margin,
      contentWidth,
      imgHeight
    )
  } else {
    // Multi-page: slice canvas into page-height chunks
    const pageCanvas = document.createElement('canvas')
    const pageCtx = pageCanvas.getContext('2d')!
    const pageHeightPx = Math.floor((maxImgHeight / ratio) * 2) // pixels for one page at scale:2

    let yOffset = 0
    let page = 0

    while (yOffset < canvas.height) {
      const sliceHeight = Math.min(pageHeightPx, canvas.height - yOffset)
      pageCanvas.width = canvas.width
      pageCanvas.height = sliceHeight
      pageCtx.drawImage(canvas, 0, yOffset, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight)

      const sliceImgHeight = (sliceHeight / 2) * ratio

      if (page > 0) pdf.addPage()
      pdf.addImage(pageCanvas.toDataURL('image/png'), 'PNG', margin, margin, contentWidth, sliceImgHeight)

      yOffset += sliceHeight
      page++
    }
  }

  pdf.save(`${filename}-${Date.now()}.pdf`)
}
