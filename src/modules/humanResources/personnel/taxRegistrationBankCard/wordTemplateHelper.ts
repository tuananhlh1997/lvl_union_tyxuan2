// Word template helper for Bank Card Report
// Strategy: Pure PizZip + string replacement (no docxtemplater)
// COMPREHENSIVE FIX:
// 1. Handles duplicate w14:paraId/textId (Hex 8 chars)
// 2. Handles duplicate drawing IDs (wp14:anchorId, wp:docPr id, pic:cNvPr id) (Int/Hex)
// 3. Handles footnotes (duplication + remapping)
// 4. Handles Page Breaks correctly to avoid blank pages

import PizZip from 'pizzip';
import dayjs from 'dayjs';

/**
 * Generate a random 8-char hex string for w14:paraId / w14:textId
 */
function randomHexId(): string {
  const chars = '0123456789ABCDEF';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * 16));
  }
  return result;
}

/**
 * Generate a random positive integer for drawing IDs
 */
function randomIntId(): string {
  return Math.floor(Math.random() * 1000000000).toString();
}

/**
 * Replace all ID attributes with fresh unique values
 */
function regenerateAllIds(xml: string, usedIds: Set<string>): string {
  let result = xml;

  // 1. w14:paraId and w14:textId (Hex 8)
  result = result.replace(/w14:(paraId|textId)="([^"]+)"/g, (match, attr) => {
    let newId;
    do { newId = randomHexId(); } while (usedIds.has(newId));
    usedIds.add(newId);
    return `w14:${attr}="${newId}"`;
  });

  // 2. wp14:anchorId and wp14:editId (Hex 8)
  result = result.replace(/wp14:(anchorId|editId)="([^"]+)"/g, (match, attr) => {
    let newId;
    do { newId = randomHexId(); } while (usedIds.has(newId));
    usedIds.add(newId);
    return `wp14:${attr}="${newId}"`;
  });

  // 3. wp:docPr id (Integer) - Drawing Object ID
  result = result.replace(/wp:docPr id="([^"]+)"/g, () => {
    let newId;
    do { newId = randomIntId(); } while (usedIds.has(newId));
    usedIds.add(newId);
    return `wp:docPr id="${newId}"`;
  });

  // 4. pic:cNvPr id (Integer) - Picture Non-Visual Properties ID
  result = result.replace(/pic:cNvPr id="([^"]+)"/g, () => {
    let newId;
    do { newId = randomIntId(); } while (usedIds.has(newId));
    usedIds.add(newId);
    return `pic:cNvPr id="${newId}"`;
  });

  return result;
}

/**
 * Reassign footnote reference IDs in body content
 * Returns updated XML and the mapping of old->new IDs
 */
function remapFootnoteRefs(
  xml: string,
  startId: number
): { xml: string; newFootnoteIds: Map<string, string>; nextId: number } {
  const idMap = new Map<string, string>();
  let currentId = startId;

  // Find all footnote reference IDs used in this content
  const refRegex = /w:footnoteReference w:id="(\d+)"/g;
  let m;
  while ((m = refRegex.exec(xml)) !== null) {
    const oldId = m[1];
    if (!idMap.has(oldId)) {
      idMap.set(oldId, String(currentId));
      currentId++;
    }
  }

  // Replace footnote reference IDs
  let result = xml;
  // We strictly replace w:id="OLD" with w:id="NEW" inside footnoteReference tags
  // To avoid regex overlap issues, we reconstruct the tag
  result = result.replace(/<w:footnoteReference w:id="(\d+)"/g, (match, oldId) => {
    if (idMap.has(oldId)) {
      return `<w:footnoteReference w:id="${idMap.get(oldId)}"`;
    }
    return match;
  });

  return { xml: result, newFootnoteIds: idMap, nextId: currentId };
}

export const generateBankCardReport = async (
  templatePath: string,
  data: any[]
) => {
  try {
    // Fetch template file
    const response = await fetch(templatePath);
    const arrayBuffer = await response.arrayBuffer();

    // Load template ZIP
    const outputZip = new PizZip(arrayBuffer);
    const originalXml = outputZip.file("word/document.xml")?.asText();
    const footnotesXml = outputZip.file("word/footnotes.xml")?.asText();

    if (!originalXml) {
      throw new Error("Could not read document.xml from template");
    }

    // Parse the XML structure
    const bodyStartMatch = originalXml.match(/<w:body[^>]*>/);
    const bodyEndIndex = originalXml.lastIndexOf("</w:body>");

    if (!bodyStartMatch || bodyStartMatch.index === undefined || bodyEndIndex === -1) {
      throw new Error("Could not parse document body");
    }

    const bodyStartIndex = bodyStartMatch.index + bodyStartMatch[0].length;

    // Extract sectPr (section properties - keep only once at the end)
    const bodyInner = originalXml.slice(bodyStartIndex, bodyEndIndex);
    const sectPrMatch = bodyInner.match(/(<w:sectPr[\s\S]*?<\/w:sectPr>)\s*$/);
    let sectPr = "";
    let contentEndOffset = bodyInner.length;

    if (sectPrMatch && sectPrMatch.index !== undefined) {
      sectPr = sectPrMatch[1];
      contentEndOffset = sectPrMatch.index;
    }

    // Extract the body content (without sectPr) - this is our "template content"
    let templateContent = originalXml.slice(bodyStartIndex, bodyStartIndex + contentEndOffset);

    // AGGRESSIVE TRIM: Remove trailing empty paragraphs to prevent blank pages
    // We remove any <w:p> that doesn't contain <w:t>, <w:drawing>, <w:object>, or <w:br w:type="page"/>
    // This loops until no more empty paragraphs are found at the end.
    while (true) {
      const lastPIndex = templateContent.lastIndexOf('<w:p');
      if (lastPIndex === -1) break;

      const lastP = templateContent.slice(lastPIndex);

      // Check if it's an "empty" paragraph (no text, no drawing, no object)
      // Note: It might have properties <w:pPr>, spacing, tabs, etc.
      // If it contains a manual page break <w:br w:type="page"/>, we treat it as CONTENT (keep it).
      const hasContent = lastP.includes('<w:t') ||
        lastP.includes('<w:drawing') ||
        lastP.includes('<w:object') ||
        lastP.includes('w:br w:type="page"');

      if (!hasContent) {
        // It's empty or just formatting -> remove it
        templateContent = templateContent.slice(0, lastPIndex);
      } else {
        // It has content -> stop trimming
        break;
      }
    }

    // Collect all existing IDs from the ENTIRE document (headers, footers, etc) to ensure uniqueness
    const usedIds = new Set<string>();
    const allFiles = outputZip.file(/word\/.*\.xml/).map((f: any) => f.asText());
    allFiles.forEach((xmlContent: string) => {
      const idRegex = /(?:w14:paraId|w14:textId|wp14:anchorId|wp14:editId|wp:docPr id|pic:cNvPr id)="([^"]+)"/g;
      let match;
      while ((match = idRegex.exec(xmlContent)) !== null) {
        usedIds.add(match[1]);
      }
    });

    // Get max footnote ID from footnotes.xml
    let maxFootnoteId = 0;
    if (footnotesXml) {
      const fnIdRegex = /w:id="(-?\d+)"/g;
      let fnMatch;
      while ((fnMatch = fnIdRegex.exec(footnotesXml)) !== null) {
        const id = parseInt(fnMatch[1], 10);
        if (id > maxFootnoteId) maxFootnoteId = id;
      }
    }

    // Collect the original footnote definitions (only real ones: id >= 1)
    const originalFootnotes: Map<string, string> = new Map();
    if (footnotesXml) {
      const fnDefRegex = /<w:footnote w:id="(\d+)"[\s\S]*?<\/w:footnote>/g;
      let fnDefMatch;
      while ((fnDefMatch = fnDefRegex.exec(footnotesXml)) !== null) {
        const id = fnDefMatch[1];
        if (parseInt(id, 10) >= 1) {
          originalFootnotes.set(id, fnDefMatch[0]);
        }
      }
    }

    let mergedContent = "";
    let newFootnoteDefs = ""; // Additional footnote definitions to add
    let nextFootnoteId = maxFootnoteId + 1;

    for (let i = 0; i < data.length; i++) {
      const item = data[i];

      // Clone template content
      let itemContent = templateContent;

      // Replace merge fields «Variable» with actual data
      const replacements: Record<string, string> = {
        '«Họ_Tên»': item.hoten || '',
        '«Ngày_sinh»': item.ngaysinh ? dayjs(item.ngaysinh).format('DD/MM/YYYY') : '',
        '«Số_CCCD»': item.cccd || '',
        '«Nơi_Cấp»': item.noicap || '',
        '«Số_điện_thoại_di_động»': item.sdt || '',
        '«Địa_chỉ_thường_trú_mới»': item.diachI_TT || '',
        '«Số_Thẻ»': item.sothe || '',
        '«Ngày_cấp»': item.ngaycap ? dayjs(item.ngaycap).format('DD/MM/YYYY') : '',
        '«Nơi_sinh»': item.noisinh || '',
      };

      for (const [placeholder, value] of Object.entries(replacements)) {
        itemContent = itemContent.split(placeholder).join(value);
      }

      // 1. Regenerate ALL IDs to ensure uniqueness (prevent corruption)
      if (i >= 0) {
        itemContent = regenerateAllIds(itemContent, usedIds);

        // 2. Remap footnote references
        if (footnotesXml) {
          const { xml: remappedXml, newFootnoteIds, nextId } = remapFootnoteRefs(itemContent, nextFootnoteId);
          itemContent = remappedXml;
          nextFootnoteId = nextId;

          // 3. Create new footnote definitions
          for (const [oldId, newId] of newFootnoteIds) {
            const originalDef = originalFootnotes.get(oldId);
            if (originalDef) {
              let newDef = originalDef.replace(
                `w:id="${oldId}"`,
                `w:id="${newId}"`
              );
              newDef = regenerateAllIds(newDef, usedIds);
              newFootnoteDefs += newDef;
            }
          }
        }
      }

      // Add page break between records (not after the last one)
      if (i < data.length - 1) {
        // Find the last closing paragraph tag
        const lastPCloseIndex = itemContent.lastIndexOf('</w:p>');
        if (lastPCloseIndex !== -1) {
          // Inject the page break BEFORE the closing </w:p>
          // reusing the last paragraph properties
          itemContent = itemContent.slice(0, lastPCloseIndex) +
            `<w:r><w:br w:type="page"/></w:r>` +
            itemContent.slice(lastPCloseIndex);
        } else {
          // Fallback: if no paragraph found (unlikely), append a new one
          itemContent += `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
        }
      }

      mergedContent += itemContent;
    }

    // Reassemble document.xml
    const beforeBody = originalXml.slice(0, bodyStartIndex);
    const afterBody = originalXml.slice(bodyEndIndex); // </w:body></w:document>
    const finalXml = beforeBody + mergedContent + sectPr + afterBody;
    outputZip.file("word/document.xml", finalXml);

    // Update footnotes.xml with new footnote definitions
    if (footnotesXml && newFootnoteDefs) {
      const closingTag = "</w:footnotes>";
      const updatedFootnotes = footnotesXml.replace(
        closingTag,
        newFootnoteDefs + closingTag
      );
      outputZip.file("word/footnotes.xml", updatedFootnotes);
    }

    // Generate blob
    const blob = outputZip.generate({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    return blob;
  } catch (error) {
    console.error('Error generating Word document:', error);
    throw error;
  }
};