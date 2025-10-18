import { FarmingTask, WeatherAdvisory, PestAnalysis } from '../types';

// We need to declare the global jspdf object and the autoTable plugin method for TypeScript
// as they are loaded from a CDN script in index.html.
declare global {
  interface Window {
    jspdf: any;
  }
}

/**
 * Downloads the Farming Calendar task list as a formatted PDF document.
 * @param tasks - An array of FarmingTask objects to include in the PDF.
 * @param cropName - The name of the crop for the PDF title.
 */
export const downloadFarmingCalendarPDF = (tasks: FarmingTask[], cropName: string) => {
  // Use the jsPDF constructor from the window object loaded via CDN.
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // Add a title to the document.
  doc.setFontSize(18);
  doc.text(`SmartKisan Farming Calendar for ${cropName}`, 14, 22);
  doc.setFontSize(11);
  doc.setTextColor(100);

  // Prepare table data for the jspdf-autotable plugin.
  const tableColumn = ["Timeline", "Task", "Category", "Description", "Resources"];
  const tableRows: (string | null)[][] = [];

  tasks.forEach(task => {
    const taskData = [
      task.timeline,
      `${task.taskName}${task.isCritical ? ' (Critical)' : ''}`,
      task.category,
      task.description,
      task.resources.join('\n'),
    ];
    tableRows.push(taskData);
  });

  // Use the autoTable plugin (attached to the jsPDF instance) to generate the table.
  (doc as any).autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 30,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [46, 125, 50], // Header color: dark green
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [240, 244, 248] // Alternating row color
    },
    columnStyles: {
      3: { cellWidth: 50 }, // 'Description' column
      4: { cellWidth: 40 }, // 'Resources' column
    },
  });

  // Trigger the browser to download the generated PDF.
  doc.save(`SmartKisan_Farming_Calendar_${cropName}.pdf`);
};

/**
 * Downloads the Weather Advisory as a formatted PDF document.
 * @param advisory - The WeatherAdvisory object containing the data.
 * @param location - The location for which the advisory was generated.
 */
export const downloadWeatherAdvisoryPDF = (advisory: WeatherAdvisory, location: string) => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let yPos = 22; // Initial Y position for writing text.

  // Add the document title.
  doc.setFontSize(18);
  doc.text(`SmartKisan Weather Advisory for ${location}`, 14, yPos);
  yPos += 15;

  // Forecast Summary Section
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Predicted Weather Summary', 14, yPos);
  yPos += 7;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  const summaryLines = doc.splitTextToSize(advisory.forecastSummary, 180);
  doc.text(summaryLines, 14, yPos);
  yPos += summaryLines.length * 5 + 10;

  // Farming Advisory Section
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Your 7-Day Farming Advisory', 14, yPos);
  yPos += 7;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  // Process bullet points from the advisory string for clean formatting.
  const advisoryParts = advisory.advisory.split(/(\* .*\n?)/g).filter(part => part.trim() !== '');
  advisoryParts.forEach(part => {
      const line = part.startsWith('* ') ? `• ${part.substring(2)}` : part;
      const advisoryLines = doc.splitTextToSize(line, 180);
      doc.text(advisoryLines, 14, yPos);
      yPos += advisoryLines.length * 5 + 2;
  });
  yPos += 8;

  // Urgent Warnings Section (only if there are warnings)
  if (advisory.warnings.length > 0) {
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(200, 0, 0); // Use red color for warnings.
    doc.text('Urgent Warnings', 14, yPos);
    yPos += 7;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0); // Reset color to black.
    advisory.warnings.forEach(warning => {
      const warningLine = `• ${warning}`;
      const warningLines = doc.splitTextToSize(warningLine, 180);
      doc.text(warningLines, 14, yPos);
      yPos += warningLines.length * 5 + 2;
    });
  }

  // Trigger the browser to download the generated PDF.
  doc.save(`SmartKisan_Weather_Advisory_${location}.pdf`);
};


/**
 * A helper function to add a section with a title and a list of bullet points to a PDF.
 * @param doc - The jsPDF document instance.
 * @param title - The title of the section.
 * @param items - An array of strings to be listed as bullet points.
 * @param yPos - The current Y position on the PDF.
 * @returns The updated Y position after adding the section.
 */
const addListSection = (doc: any, title: string, items: string[], yPos: number): number => {
    if (items.length === 0) return yPos;
    let currentY = yPos;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(title, 14, currentY);
    currentY += 7;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    items.forEach(item => {
        const itemLines = doc.splitTextToSize(`• ${item}`, 180);
        // Check for page overflow before writing
        if (currentY + itemLines.length * 5 > 280) {
            doc.addPage();
            currentY = 20;
        }
        doc.text(itemLines, 14, currentY);
        currentY += itemLines.length * 5 + 2;
    });
    return currentY + 8;
};


/**
 * Downloads the Pest & Disease Analysis as a formatted PDF document.
 * @param analysis - The PestAnalysis object.
 * @param imagePreviewUrl - The URL of the image preview to embed in the PDF.
 */
export const downloadPestAnalysisPDF = (analysis: PestAnalysis, imagePreviewUrl: string) => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let yPos = 22;

    // Document Title
    doc.setFontSize(18);
    doc.text('SmartKisan Pest & Disease Analysis', 14, yPos);
    yPos += 15;

    // Add Image
    try {
      // Add the image with a max width/height to avoid distortion
      doc.addImage(imagePreviewUrl, 'JPEG', 14, yPos, 80, 80);
    } catch (e) {
      console.error("jsPDF error adding image:", e);
      doc.text("Error: Could not display image.", 14, yPos);
    }
    yPos += 90; // Move Y position below the image

    // Analysis Result Section
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    const isHealthy = analysis.issueName === 'Healthy';
    doc.setTextColor(isHealthy ? 34 : 200, isHealthy ? 139 : 0, isHealthy ? 34 : 0); // Green for healthy, red for issue
    doc.text(`Analysis Result: ${analysis.issueName}`, 14, yPos);
    yPos += 7;
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0); // Reset color
    const descriptionLines = doc.splitTextToSize(analysis.description, 180);
    doc.text(descriptionLines, 14, yPos);
    yPos += descriptionLines.length * 5 + 10;

    // Treatment/Prevention Sections (only if not healthy)
    if (!isHealthy) {
        yPos = addListSection(doc, 'Organic Treatments', analysis.organicTreatment, yPos);
        yPos = addListSection(doc, 'Chemical Treatments', analysis.chemicalTreatment, yPos);
        yPos = addListSection(doc, 'Preventive Measures', analysis.preventiveMeasures, yPos);
    }

    doc.save(`SmartKisan_Pest_Analysis_${analysis.issueName.replace(/\s/g, '_')}.pdf`);
};
