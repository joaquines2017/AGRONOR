import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Genera un PDF a partir de un elemento HTML
 * @param elementId - ID del elemento HTML a convertir
 * @param filename - Nombre del archivo PDF (sin extensión)
 * @param options - Opciones adicionales
 * @returns Promise<Blob> - El blob del PDF generado
 */
export const generatePDF = async (
  elementId: string,
  filename: string,
  options?: {
    orientation?: 'portrait' | 'landscape';
    format?: 'a4' | 'letter';
    quality?: number;
    download?: boolean; // Si es true, descarga. Si es false, solo genera el Blob
  }
): Promise<Blob> => {
  const element = document.getElementById(elementId);
  
  if (!element) {
    throw new Error(`Elemento con ID "${elementId}" no encontrado`);
  }

  try {
    // Capturar el elemento como imagen
    const canvas = await html2canvas(element, {
      scale: options?.quality || 2, // Mayor calidad
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      allowTaint: true,
      foreignObjectRendering: false,
      imageTimeout: 0,
      removeContainer: true,
    });

    const imgData = canvas.toDataURL('image/png');
    
    // Dimensiones A4 en mm
    const pdfWidth = 210;
    const pdfHeight = 297;
    
    // Calcular dimensiones proporcionales
    const imgWidth = pdfWidth - 20; // Margen de 10mm a cada lado
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Crear PDF
    const pdf = new jsPDF({
      orientation: options?.orientation || 'portrait',
      unit: 'mm',
      format: options?.format || 'a4',
    });

    let heightLeft = imgHeight;
    let position = 10; // Margen superior

    // Agregar primera página
    pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    // Si el contenido es más alto que una página, agregar páginas adicionales
    while (heightLeft > 0) {
      position = heightLeft - imgHeight + 10;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    // Si download es true (por defecto), descargar el PDF
    if (options?.download !== false) {
      pdf.save(`${filename}.pdf`);
    }

    // Retornar el blob del PDF
    return pdf.output('blob');
  } catch (error) {
    console.error('Error al generar PDF:', error);
    throw new Error('Error al generar el PDF');
  }
};

/**
 * Genera un PDF con mejor calidad para documentos de ventas
 */
export const generateSalesPDF = async (
  elementId: string,
  filename: string
): Promise<Blob> => {
  return generatePDF(elementId, filename, {
    orientation: 'portrait',
    format: 'a4',
    quality: 3, // Alta calidad
  });
};

/**
 * Genera un PDF y lo abre en una nueva ventana para vista previa
 */
export const previewPDF = async (
  elementId: string,
  filename: string
): Promise<void> => {
  const pdfBlob = await generatePDF(elementId, filename, {
    orientation: 'portrait',
    format: 'a4',
    quality: 3,
    download: false, // No descargar, solo generar el blob
  });

  // Crear una URL del blob
  const blobUrl = URL.createObjectURL(pdfBlob);
  
  // Abrir en una nueva ventana
  const newWindow = window.open(blobUrl, '_blank');
  
  if (!newWindow) {
    throw new Error('No se pudo abrir la ventana de vista previa. Verifica que los pop-ups estén habilitados.');
  }
  
  // Liberar la URL cuando la ventana se cierre
  newWindow.addEventListener('unload', () => {
    URL.revokeObjectURL(blobUrl);
  });
};
