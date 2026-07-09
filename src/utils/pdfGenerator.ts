import { jsPDF } from 'jspdf';
import { formatCurrency } from './currency';

export interface PlannedTrip {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelStyle: string;
  budget: number;
  travelers: number;
  interests?: string[];
  currencySymbol?: string;
  currencyCode?: string;
  itinerary?: Array<{
    day: number;
    theme?: string;
    date?: string;
    weatherRecommendation?: string;
    activities?: Array<{
      name: string;
      time: string;
      location: string;
      description: string;
      type?: string;
      estimatedCost?: number;
    }>;
  }>;
}

export interface PDFGenerationOptions {
  includeWeather?: boolean;
  includeBudget?: boolean;
  includePacking?: boolean;
}

interface PackingItem {
  id: string;
  name: string;
  quantity?: string;
  notes?: string;
  packed: boolean;
}

interface PackingCategory {
  category: string;
  items: PackingItem[];
}

export function generateStructuredPDF(plannedTrip: PlannedTrip, options?: PDFGenerationOptions) {
  const doc = new jsPDF('p', 'mm', 'a4'); // A4: 210mm x 297mm
  const symbol = plannedTrip.currencySymbol || '₹';
  const code = plannedTrip.currencyCode || 'INR';

  // Helper colors matching Toji's slate, gold, and violet accents
  const primaryDark = [17, 14, 24];      // #110e18
  const secondaryDark = [28, 18, 51];    // #1c1233
  const violetAccent = [109, 40, 217];   // #6d28d9
  const goldAccent = [217, 119, 6];      // #d97706
  const slateGray = [100, 116, 139];     // #64748b
  const lightGray = [241, 245, 249];     // #f1f5f9
  const textWhite = [255, 255, 255];
  const textDark = [15, 23, 42];

  // Dynamic layout helpers
  let y = 30;
  const margin = 20;
  const pageHeight = 297;
  const pageWidth = 210;
  const contentWidth = pageWidth - (margin * 2); // 170mm content area

  // Check and push to a new page dynamically to prevent cut-offs
  const checkNewPage = (neededHeight: number): boolean => {
    if (y + neededHeight > pageHeight - margin - 15) { // 15mm reserved for footer
      doc.addPage();
      y = margin + 12; // Start below the running header
      return true;
    }
    return false;
  };

  const drawSectionHeader = (number: string, title: string) => {
    checkNewPage(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`${number}. ${title.toUpperCase()}`, margin, y);
    
    doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.setLineWidth(0.6);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    
    y += 11;
  };

  const wrapText = (text: string, x: number, startY: number, maxW: number, lineSpacing: number): number => {
    const lines = doc.splitTextToSize(text, maxW);
    lines.forEach((line: string, index: number) => {
      doc.text(line, x, startY + index * lineSpacing);
    });
    return startY + lines.length * lineSpacing;
  };

  const drawRedactedSection = (title: string, reason: string) => {
    checkNewPage(26);
    doc.setFillColor(254, 242, 242); // red-50
    doc.rect(margin, y, contentWidth, 20, 'F');
    doc.setDrawColor(239, 68, 68); // red-500
    doc.setLineWidth(0.4);
    doc.rect(margin, y, contentWidth, 20, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(220, 38, 38); // red-600
    doc.text(`SECTION EXCLUDED: ${title.toUpperCase()}`, margin + 6, y + 7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(127, 29, 29); // red-900
    doc.text(reason, margin + 6, y + 14);
    y += 25;
  };

  // ---------------- PAGE 1: COVER PAGE (Elegant Dark theme) ----------------
  doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative border
  doc.setDrawColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.setLineWidth(1);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20, 'S');
  
  doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.setLineWidth(0.5);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24, 'S');

  // Cover content
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("TOJI'S STRATEGIC INTEL BRIEFING", pageWidth / 2, 50, { align: 'center' });

  doc.setFontSize(32);
  doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
  doc.text("OPERATIONAL BRIEF", pageWidth / 2, 72, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.text(`DESTINATION PROTOCOL: ${plannedTrip.destination.toUpperCase()}`, pageWidth / 2, 87, { align: 'center' });

  // Custom visual geometric graphic
  doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.setLineWidth(0.5);
  doc.line(30, 115, pageWidth - 30, 115);
  doc.setFillColor(secondaryDark[0], secondaryDark[1], secondaryDark[2]);
  doc.rect(75, 105, 60, 20, 'F');
  doc.rect(75, 105, 60, 20, 'S');
  doc.setFontSize(11);
  doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
  doc.text("ACTIVE MISSION", pageWidth / 2, 117, { align: 'center' });

  // Trip details block on Cover
  doc.setFillColor(15, 12, 22);
  doc.rect(25, 145, 160, 80, 'F');
  doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.setLineWidth(0.3);
  doc.rect(25, 145, 160, 80, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("TACTICAL METADATA", 35, 158);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);
  
  doc.text(`Origin Base: ${plannedTrip.origin}`, 35, 172);
  doc.text(`Destination: ${plannedTrip.destination}`, 35, 180);
  doc.text(`Campaign Timeline: ${plannedTrip.startDate} - ${plannedTrip.endDate}`, 35, 188);
  doc.text(`Strategic Style: ${plannedTrip.travelStyle}`, 35, 196);
  doc.text(`Assigned Travelers: ${plannedTrip.travelers} Operator(s)`, 35, 204);
  doc.text(`Interest Filters: ${plannedTrip.interests?.join(', ') || 'N/A'}`, 35, 212);

  // Sign-off
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
  doc.text("Strategic directive generated via AI-model telemetry.", pageWidth / 2, 250, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("CLASSIFIED INFORMATION  |  DO NOT COPY", pageWidth / 2, 260, { align: 'center' });


  // ---------------- PAGE 2: EXEC SUMMARY & CLIMATIC PROFILE ----------------
  doc.addPage();
  y = 30;

  drawSectionHeader("01", "Executive Summary & Climate Profile");

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);

  const summaryParagraph = `This briefing document outlines the official strategic travel itinerary for the upcoming deployment to ${plannedTrip.destination}, departing from ${plannedTrip.origin}. Tailored specifically for a ${plannedTrip.travelStyle} style over the campaign window from ${plannedTrip.startDate} to ${plannedTrip.endDate}, this operational plan ensures optimal allocation of resources, structured timetables, and contingency plans. Interest variables such as ${plannedTrip.interests?.join(', ') || 'general exploration'} have been cross-referenced with local telemetry to curate top-tier tactical points of interest.`;
  y = wrapText(summaryParagraph, margin, y, contentWidth, 5) + 8;

  // Climatic Intelligence Section
  if (options?.includeWeather !== false) {
    checkNewPage(15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.text("CLIMATIC INTELLIGENCE REPORT", margin, y);
    
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y + 3, pageWidth - margin, y + 3);
    y += 9;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
    doc.text("Daily weather outlooks mapped from historical records and local forecasts:", margin, y);
    y += 6;

    const daysWithWeather = plannedTrip.itinerary || [];
    
    if (daysWithWeather.length > 0) {
      daysWithWeather.forEach((day) => {
        const weatherText = day.weatherRecommendation || "Fair atmospheric conditions expected. Proceed with scheduled light layers.";
        const wrappedWeather = doc.splitTextToSize(weatherText, contentWidth - 10);
        const cardHeight = 9 + (wrappedWeather.length * 4.2);
        
        checkNewPage(cardHeight + 4);
        
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, cardHeight, 'F');
        
        // Emerald left border line
        doc.setFillColor(16, 185, 129);
        doc.rect(margin, y, 2.5, cardHeight, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(textDark[0], textDark[1], textDark[2]);
        doc.text(`Day ${day.day} - ${day.date || 'Scheduled Outlook'}`, margin + 6, y + 5);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
        
        wrappedWeather.forEach((line: string, i: number) => {
          doc.text(line, margin + 6, y + 10 + (i * 4.2));
        });
        
        y += cardHeight + 4;
      });
    } else {
      // Fallback outlook
      checkNewPage(24);
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 16, 'F');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
      doc.text("Universal seasonal climate expected. Carry standard travel apparel and hydration gear.", margin + 6, y + 9);
      y += 20;
    }
  } else {
    drawRedactedSection("Climatic Intelligence", "Weather recommendations disabled by operator.");
  }


  // ---------------- PAGE 3: FINANCIAL BLUEPRINT & CAPITAL ALLOCATION ----------------
  if (options?.includeBudget !== false) {
    drawSectionHeader("02", "Financial Blueprint & Resource Allocation");

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    
    const budgetParagraph = `A structured financial overview is essential for campaign success. Below lies the itemized capital allocation, estimating expenses across activities, transport, and contingencies. Keeping spending aligned with the designated budget limits ensures frictionless movement across all operational sectors.`;
    y = wrapText(budgetParagraph, margin, y, contentWidth, 5) + 8;

    // Capital Allocation Cards (Three Column Grid)
    checkNewPage(28);
    const cardW = (contentWidth - 8) / 3;

    // Calculate total activity expenses dynamically
    let totalActivityCost = 0;
    plannedTrip.itinerary?.forEach((day) => {
      day.activities?.forEach((act) => {
        if (act.estimatedCost) {
          totalActivityCost += act.estimatedCost;
        }
      });
    });
    const contingency = Math.max(0, plannedTrip.budget - totalActivityCost);

    // Card 1: TOTAL CAPITAL (Gold/Amber Theme)
    doc.setFillColor(254, 243, 199); // amber-100
    doc.rect(margin, y, cardW, 22, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9); // amber-700
    doc.text("TOTAL CAPITAL", margin + 5, y + 6);
    doc.setFontSize(12);
    doc.setTextColor(120, 53, 4); // amber-900
    doc.text(formatCurrency(plannedTrip.budget, symbol, code), margin + 5, y + 15);

    // Card 2: ESTIMATED ACTIVITY COST (Violet Theme)
    doc.setFillColor(243, 232, 255); // violet-100
    doc.rect(margin + cardW + 4, y, cardW, 22, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(109, 40, 217); // violet-700
    doc.text("ESTIMATED ACTIVITY", margin + cardW + 9, y + 6);
    doc.setFontSize(12);
    doc.setTextColor(88, 28, 135); // violet-900
    doc.text(formatCurrency(totalActivityCost, symbol, code), margin + cardW + 9, y + 15);

    // Card 3: CONTINGENCY FUND (Emerald Theme)
    doc.setFillColor(209, 250, 229); // emerald-100
    doc.rect(margin + (cardW * 2) + 8, y, cardW, 22, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(4, 120, 87); // emerald-700
    doc.text("CONTINGENCY FUND", margin + (cardW * 2) + 13, y + 6);
    doc.setFontSize(12);
    doc.setTextColor(6, 78, 59); // emerald-900
    doc.text(formatCurrency(contingency, symbol, code), margin + (cardW * 2) + 13, y + 15);

    y += 28;

    // Cost Allocation Table Header
    checkNewPage(15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.text("DETAILED ACTIVITY EXPENDITURE PROTOCOL", margin, y);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y + 3, pageWidth - margin, y + 3);
    y += 8;

    // Draw table header
    checkNewPage(10);
    doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
    doc.text("SECTOR / DAY", margin + 3, y + 5.5);
    doc.text("ACTIVITY DESCRIPTION", margin + 35, y + 5.5);
    doc.text("ESTIMATED COST", pageWidth - margin - 3, y + 5.5, { align: 'right' });
    y += 8.2;

    let hasExpenses = false;
    
    plannedTrip.itinerary?.forEach((day) => {
      day.activities?.forEach((act) => {
        hasExpenses = true;
        const wrappedName = doc.splitTextToSize(act.name, contentWidth - 45);
        const rowHeight = Math.max(8, 4 + (wrappedName.length * 4));
        
        checkNewPage(rowHeight + 0.2);
        
        const isEvenRow = Math.floor(y) % 2 === 0;
        doc.setFillColor(isEvenRow ? 250 : 241, isEvenRow ? 250 : 245, isEvenRow ? 252 : 249);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(textDark[0], textDark[1], textDark[2]);
        doc.text(`Day ${day.day}`, margin + 3, y + 5);
        
        wrappedName.forEach((line: string, i: number) => {
          doc.text(line, margin + 35, y + 5 + (i * 4));
        });
        
        const costText = act.estimatedCost ? formatCurrency(act.estimatedCost, symbol, code) : 'Free';
        doc.text(costText, pageWidth - margin - 3, y + 5, { align: 'right' });
        
        y += rowHeight + 0.2;
      });
    });

    if (!hasExpenses) {
      checkNewPage(12);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
      doc.text("No specific activity expenditures declared. Universal travel allowance applies.", pageWidth / 2, y + 7, { align: 'center' });
      y += 12;
    }
    y += 4;
  } else {
    drawRedactedSection("Financial Blueprint", "Budget parameters deactivated by operator.");
  }


  // ---------------- PAGE 4: TACTICAL GEAR & MANIFEST ----------------
  if (options?.includePacking !== false) {
    drawSectionHeader("03", "Tactical Gear & Packing Manifest");

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    
    const packingIntro = `A meticulously structured gear payload guarantees perfect operation. Below is your active packing list. Subsections are customized based on your destination and itinerary options. Checkboxes represent packed items.`;
    y = wrapText(packingIntro, margin, y, contentWidth, 5) + 8;

    // Check if custom packing data exists in localStorage
    const savedStructured = localStorage.getItem(`packing_list_structured_${plannedTrip.destination}`);
    if (savedStructured) {
      try {
        const categories: PackingCategory[] = JSON.parse(savedStructured);
        let renderedAny = false;
        
        categories.forEach((cat) => {
          if (cat.items.length === 0) return;
          renderedAny = true;
          
          checkNewPage(15);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.5);
          doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
          doc.text(cat.category.toUpperCase(), margin, y);
          
          doc.setDrawColor(226, 232, 240);
          doc.setLineWidth(0.3);
          doc.line(margin, y + 2, pageWidth - margin, y + 2);
          y += 6;

          cat.items.forEach((item) => {
            checkNewPage(6);
            
            // Draw checkbox
            doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
            doc.setLineWidth(0.4);
            doc.rect(margin + 2, y - 3, 3, 3, 'S');
            
            if (item.packed) {
              doc.setFillColor(16, 185, 129); // Green fill
              doc.rect(margin + 2.5, y - 2.5, 2, 2, 'F');
              
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(8.5);
              doc.setTextColor(16, 185, 129);
              doc.text("✓", margin + 2.2, y - 0.5);
            }
            
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            doc.setTextColor(item.packed ? slateGray[0] : textDark[0], item.packed ? slateGray[1] : textDark[1], item.packed ? slateGray[2] : textDark[2]);
            
            let itemText = item.name;
            if (item.quantity) itemText += ` (Qty: ${item.quantity})`;
            if (item.notes) itemText += ` — ${item.notes}`;
            
            doc.text(itemText, margin + 8, y - 0.5);
            y += 5.5;
          });
          y += 3;
        });

        if (!renderedAny) {
          drawDefaultPackingList();
        }
      } catch (e) {
        drawDefaultPackingList();
      }
    } else {
      drawDefaultPackingList();
    }
  } else {
    drawRedactedSection("Packing Manifest", "Tactical gear packing records excluded.");
  }

  function drawDefaultPackingList() {
    const defaultCategories = [
      {
        title: "PRIMARY CRITICAL DOCUMENTATION",
        items: [
          "Government Passport & Visa Hardcopies",
          "Assigned Flight, Rail, and Hotel Vouchers",
          "Local Currency Cash Reserves & Backup Cards",
          "Medical Cards, Insurance Briefings, and Personal Identification"
        ]
      },
      {
        title: "ADAPTIVE CLIMATE APPAREL",
        items: [
          "Light/breathable activewear (for day exploration)",
          "Sturdy, broken-in trekking footwear / walking shoes",
          "Formal attire (for scheduled restaurant briefings)",
          "Waterproof outer shell jacket or portable umbrella",
          "Sun visor cap, shades, and eye protectors"
        ]
      },
      {
        title: "HARDWARE & SIGNAL DEPLOYMENT",
        items: [
          "Primary mobile field communicator & chargers",
          "Universal electrical wall outlet adapters",
          "External portable battery bank (minimum 10k mAh)",
          "Optical hardware / camera & memory modules"
        ]
      },
      {
        title: "RECOVERY & MEDICAL INTEL",
        items: [
          "Broad-spectrum sunscreen protector (SPF 50+)",
          "Anti-bug formula / insect repellent",
          "Personal medical pack (aspirin, rehydration, band-aids)",
          "Compact quick-dry micro-fiber towel"
        ]
      }
    ];

    defaultCategories.forEach((cat) => {
      checkNewPage(15);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
      doc.text(cat.title, margin, y);
      
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(margin, y + 2, pageWidth - margin, y + 2);
      y += 6;

      cat.items.forEach((item) => {
        checkNewPage(6);
        doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
        doc.setLineWidth(0.4);
        doc.rect(margin + 2, y - 3, 3, 3, 'S');

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(textDark[0], textDark[1], textDark[2]);
        doc.text(item, margin + 8, y - 0.5);
        y += 5.5;
      });
      y += 3;
    });
  }


  // ---------------- PAGE 5: DYNAMIC DAY-BY-DAY SCHEDULE ----------------
  drawSectionHeader("04", "Detailed Strategic Itinerary");

  const itineraryIntroText = `Following is your fully personalized, hour-by-hour operational timeline. This schedule is optimized for efficient traversal, ensuring you secure all key objectives. Completed actions are flagged accordingly.`;
  y = wrapText(itineraryIntroText, margin, y, contentWidth, 5) + 8;

  // Read completed activities dynamically
  let completedActivities: Record<string, boolean> = {};
  const storedObjectives = localStorage.getItem(`completed_activities_${plannedTrip.destination}`);
  if (storedObjectives) {
    try {
      completedActivities = JSON.parse(storedObjectives);
    } catch (e) {}
  }

  const itineraryDays = plannedTrip.itinerary || [];
  
  if (itineraryDays.length > 0) {
    itineraryDays.forEach((day, dIdx) => {
      // Day Header Banner Block
      checkNewPage(20);
      doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
      doc.rect(margin, y, contentWidth, 9, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
      doc.text(`DAY ${day.day}: ${day.theme?.toUpperCase() || 'EXPLORATION OUTPOST'}`, margin + 4, y + 6);
      
      if (day.date) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(255, 255, 255);
        doc.text(day.date, pageWidth - margin - 4, y + 6, { align: 'right' });
      }
      y += 12;

      // Weather recommendation row if available
      if (day.weatherRecommendation) {
        checkNewPage(10);
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y, contentWidth, 7, 'F');
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
        doc.text(`Climatic Intelligence: ${day.weatherRecommendation}`, margin + 4, y + 4.5);
        y += 10;
      }

      const activities = day.activities || [];
      if (activities.length > 0) {
        activities.forEach((act, aIdx) => {
          const actKey = `day-${day.day}-act-${aIdx}`;
          const isCompleted = !!completedActivities[actKey];
          
          const titleText = `${act.time || 'Scheduled'} — ${act.name}`;
          const locText = `Location: ${act.location || 'Local field'}`;
          const descText = act.description || 'Proceed with tactical field exploration.';
          
          const wrappedDesc = doc.splitTextToSize(descText, contentWidth - 10);
          const cardHeight = 15 + (wrappedDesc.length * 4); // calculate exact height dynamically
          
          checkNewPage(cardHeight + 4);
          
          // Card border
          doc.setDrawColor(isCompleted ? 16 : 226, isCompleted ? 185 : 232, isCompleted ? 129 : 240); // Green if completed, else slate-200
          doc.setLineWidth(isCompleted ? 0.5 : 0.3);
          doc.rect(margin, y, contentWidth, cardHeight, 'S');
          
          // Color left border strip based on food / completed status
          let accentColor = violetAccent;
          if (act.type?.toLowerCase().includes('food') || act.name.toLowerCase().includes('breakfast') || act.name.toLowerCase().includes('lunch') || act.name.toLowerCase().includes('dinner')) {
            accentColor = goldAccent;
          } else if (isCompleted) {
            accentColor = [16, 185, 129]; // Green
          }
          
          doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
          doc.rect(margin, y, 2.5, cardHeight, 'F');
          
          // Draw Title
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(textDark[0], textDark[1], textDark[2]);
          doc.text(titleText, margin + 6, y + 5);
          
          // Draw Location
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
          doc.text(locText, margin + 6, y + 9);
          
          // Draw Description lines
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(71, 85, 105);
          wrappedDesc.forEach((line: string, i: number) => {
            doc.text(line, margin + 6, y + 13.5 + (i * 4));
          });
          
          // Draw completed secured badge or cost badge
          if (isCompleted) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.5);
            doc.setFillColor(209, 250, 229); // emerald-100
            doc.rect(pageWidth - margin - 22, y + 2.5, 18, 4.5, 'F');
            doc.setTextColor(6, 78, 59); // emerald-800
            doc.text("✓ SECURED", pageWidth - margin - 13, y + 5.8, { align: 'center' });
          } else if (act.estimatedCost) {
            const costText = formatCurrency(act.estimatedCost, symbol, code);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
            doc.text(`Est: ${costText}`, pageWidth - margin - 4, y + 5, { align: 'right' });
          } else {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
            doc.text("Free Access", pageWidth - margin - 4, y + 5, { align: 'right' });
          }
          
          y += cardHeight + 4;
        });
      } else {
        checkNewPage(12);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
        doc.text("No actions scheduled for this day. Rest and maintain situational awareness.", margin + 4, y + 6);
        y += 12;
      }
      y += 4;
    });
  } else {
    // Standard structured fallback day if none
    const fallbackDays = [
      { day: 1, theme: "Arrival & Orientation" },
      { day: 2, theme: "Core Landmarks Investigation" },
      { day: 3, theme: "Cultural Immersion" }
    ];
    
    fallbackDays.forEach((day) => {
      checkNewPage(24);
      doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
      doc.rect(margin, y, contentWidth, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
      doc.text(`DAY ${day.day}: ${day.theme.toUpperCase()}`, margin + 4, y + 5.5);
      y += 12;
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
      doc.text("Universal campaign directives are active. Settle hotel lodging and explore surroundings.", margin + 4, y + 4);
      y += 10;
    });
  }


  // ---------------- PAGE 6: LOCAL INTELLIGENCE & FIELD PROTOCOLS ----------------
  drawSectionHeader("05", "Destination Intel & Local Protocols");

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  
  const protocolsIntro = `Navigating a foreign field requires strict alignment with local customs, optimal transport networks, and safety benchmarks. Memorize these survival directives prior to entering ${plannedTrip.destination}.`;
  y = wrapText(protocolsIntro, margin, y, contentWidth, 5) + 8;

  const protocols = [
    {
      title: "TRANSIT & INFRASTRUCTURE LOGISTICS",
      content: `1. Rideshare and Local Networks: Utilize approved applications (e.g., Uber, Ola, or local taxi channels) to secure reliable rates. Avoid unregistered, unmetered transit operators.\n2. Direct Navigation: Keep an offline-cached map of the target region on your field communicator. Keep hotel address credentials stored in the local language.\n3. Railway & Public Systems: For long-range transfers, book premium express seats in advance to secure comfort.`
    },
    {
      title: "LOCAL CODES, CUSTOMS & CONDUCT",
      content: `1. Dress Protocols: Align your wardrobe with religious and historical norms. When visiting sacred temples or old quarters, ensure shoulders and knees remain fully covered.\n2. Interaction Standards: Maintain calm and polite behavior. Haggling is common in local markets, but always maintain a respectful, good-natured tone.\n3. Temple Etiquette: Always remove shoes before stepping into spiritual zones. Avoid taking pictures of sacred symbols unless explicitly authorized.`
    },
    {
      title: "GASTRONOMY PROTOCOL & SAFE FUELING",
      content: `1. Hydration Guidelines: Consume strictly bottled or thoroughly filtered water. Avoid street ice cubes to prevent stomach bacteria mismatch.\n2. Premium Eateries: Prioritize highly rated establishments and crowded local stalls with fast food turnover, indicating freshness.\n3. Must-Try Local Delicacies: Explore the culinary signature of ${plannedTrip.destination} (e.g., local thalis, specialty curries, local tea, regional street food delicacies).`
    }
  ];

  protocols.forEach((p) => {
    checkNewPage(30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.text(p.title, margin, y);
    
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
    y += 7;
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
    y = wrapText(p.content, margin, y, contentWidth, 4.2) + 5;
  });


  // ---------------- PAGE 7: FIELD JOURNAL NOTES ----------------
  drawSectionHeader("06", "Strategic Field Journal & Notes");

  const journalIntroText = `Use this designated section to record spontaneous notes, memorable encounters, and field observations. Capturing these insights in real-time creates a pristine log of your travel success.`;
  y = wrapText(journalIntroText, margin, y, contentWidth, 5) + 8;

  const journalPrompts = [
    "PROMPT A: Breakthrough Experience (A moment that felt truly spectacular)",
    "PROMPT B: Gastronomic Debrief (The most exceptional local flavor tasted during deployment)"
  ];

  journalPrompts.forEach((promptText) => {
    checkNewPage(28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.text(promptText.toUpperCase(), margin, y);
    y += 6;
    
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    
    // Draw 3 lined rows for handwriting
    for (let i = 0; i < 3; i++) {
      doc.line(margin, y + 4, pageWidth - margin, y + 4);
      y += 8;
    }
    y += 2;
  });


  // ---------------- PAGE N: BACK COVER & OPERATIONS CONCLUSION (Dark theme) ----------------
  doc.addPage();
  doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Decorative border
  doc.setDrawColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.setLineWidth(1);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20, 'S');
  
  doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.setLineWidth(0.5);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24, 'S');

  // Back cover content
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("TOJI'S STRATEGIC INTEL BRIEFING", pageWidth / 2, 55, { align: 'center' });

  doc.setFontSize(26);
  doc.setTextColor(textWhite[0], textWhite[1], textWhite[2]);
  doc.text("CAMPAIGN COMPLETE", pageWidth / 2, 75, { align: 'center' });

  // Divider
  doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.setLineWidth(0.5);
  doc.line(40, 95, pageWidth - 40, 95);

  // Motivational travel quote in TIMES
  doc.setFont('times', 'italic');
  doc.setFontSize(13);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("\"The world is a book, and those who do not travel read only one page.\"", pageWidth / 2, 115, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
  doc.text("— Saint Augustine", pageWidth / 2, 122, { align: 'center' });

  // Operational Return Protocol Check
  doc.setFillColor(28, 18, 51);
  doc.rect(25, 145, 160, 65, 'F');
  doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.setLineWidth(0.3);
  doc.rect(25, 145, 160, 65, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("OPERATIONAL DEPARTURE CHECKLIST", 35, 157);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(190, 190, 195);
  doc.text("[ ] Packing checklist finalized (No hardware left behind)", 35, 170);
  doc.text("[ ] All accommodation invoices audited and settled with front desks", 35, 177);
  doc.text("[ ] Outbound terminal tickets checked for real-time schedule changes", 35, 184);
  doc.text("[ ] Tips distributed to local guides, field drivers, and support crews", 35, 191);
  doc.text("[ ] Digital field communications backed up to cloud memory blocks", 35, 198);

  // Footer / Support protocol
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
  doc.text("EMERGENCY PROTOCOLS & TACTICAL BACKUP", pageWidth / 2, 235, { align: 'center' });
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
  doc.text("In case of standard field complications, consult your designated concierge portal.", pageWidth / 2, 243, { align: 'center' });
  doc.text("Safe travels, operator.", pageWidth / 2, 249, { align: 'center' });

  doc.setFontSize(8);
  doc.setTextColor(goldAccent[0], goldAccent[1], goldAccent[2]);
  doc.text("DOCUMENT VERIFIED BY TOJI FUSHIGURO  |  SECURE CONNECTIVE LINK", pageWidth / 2, 265, { align: 'center' });


  // ---------------- HEADER & FOOTER OVERLAY (SECOND PASS FOR PERFECT TOTAL DYNAMIC COUNT) ----------------
  const totalPages = doc.getNumberOfPages();
  
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Symmetrical skip for cover (1) and back cover (totalPages)
    if (i === 1 || i === totalPages) {
      continue;
    }
    
    // Draw running header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.text(`TACTICAL BRIEF: ${plannedTrip.destination.toUpperCase()}`, margin, 12);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
    doc.text("CONFIDENTIAL TRAVEL DIRECTIVE", pageWidth - margin, 12, { align: 'right' });
    
    doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.setLineWidth(0.35);
    doc.line(margin, 15, pageWidth - margin, 15);
    
    // Draw running footer
    doc.setDrawColor(violetAccent[0], violetAccent[1], violetAccent[2]);
    doc.setLineWidth(0.35);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(slateGray[0], slateGray[1], slateGray[2]);
    doc.text(
      `Page ${i} of ${totalPages}  |  Operational Security System (OSS)  |  Toji's Tactical Suite`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Settle clean filename and trigger strategic download
  const filename = `Toji_Strategic_Plan_${plannedTrip.destination.replace(/\s+/g, '_')}.pdf`;
  doc.save(filename);
}
