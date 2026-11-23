    // =========================================================================
    // DOCUMENT UPLOAD AND MASKING (B3, module 04, both views — Q15)
    // .txt and .docx are read inside the browser (no library, nothing uploaded).
    // Asks before replacing text already in the box (Q14). Masking replaces
    // emails, phone numbers, web links and listed names after a preview.
    // Wording approved by Sam (W59–W63).
    // =========================================================================
    let pendingDocumentText = null;

    function setUploadMessage(text) {
      const el = document.getElementById(`upload-msg`);
      if (!el) return;
      el.textContent = text || ``;
      el.hidden = !text;
    }

    function startDocumentUpload() {
      const input = document.getElementById(`upload-doc-input`);
      if (!input) return;
      input.value = ``;
      input.click();
    }

    async function handleDocumentUpload(input) {
      const file = input.files && input.files[0];
      input.value = ``;
      if (!file) return;
      setUploadMessage(``);
      cancelDocumentReplace();
      const name = String(file.name || ``).toLowerCase();
      if (name.endsWith(`.pdf`) || file.type === `application/pdf`) {
        setUploadMessage(`PDF files aren't supported. Save the document as .docx or .txt, or copy and paste the text.`);
        return;
      }
      let text = null;
      try {
        if (name.endsWith(`.docx`)) text = await readDocxText(await readFileAsArrayBuffer(file));
        else if (name.endsWith(`.txt`) || file.type === `text/plain`) text = String(await readFileText(file)).replace(/^﻿/, ``);
      } catch (e) {
        text = null;
      }
      if (text === null) {
        setUploadMessage(`This file couldn't be read. Please upload a .txt or .docx file, or paste the text.`);
        return;
      }
      text = text.replace(/\r\n?/g, `\n`).trim();
      const box = document.getElementById(`input-workplace-text`);
      if (box && box.value.trim()) {
        pendingDocumentText = text;
        const confirm = document.getElementById(`upload-replace-confirm`);
        if (confirm) confirm.hidden = false;
        const btn = document.getElementById(`btn-upload-replace`);
        if (btn) btn.focus();
        return;
      }
      putTextInWorkplaceBox(text);
    }

    function putTextInWorkplaceBox(text) {
      const box = document.getElementById(`input-workplace-text`);
      if (box) box.value = text;
      appState.workplaceDraft = text;
      renderWorkbenchSection();
      persistState();
    }

    function confirmDocumentReplace() {
      if (pendingDocumentText !== null) putTextInWorkplaceBox(pendingDocumentText);
      cancelDocumentReplace();
    }

    function cancelDocumentReplace() {
      pendingDocumentText = null;
      const confirm = document.getElementById(`upload-replace-confirm`);
      if (confirm) confirm.hidden = true;
    }

    function readFileAsArrayBuffer(file) {
      if (typeof file.arrayBuffer === `function`) return file.arrayBuffer();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(file);
      });
    }

    // -------------------------------------------------------------------------
    // .docx reader: a .docx is a ZIP; the text is in word/document.xml
    // -------------------------------------------------------------------------
    async function readDocxText(arrayBuffer) {
      const bytes = new Uint8Array(arrayBuffer);
      const view = new DataView(arrayBuffer);
      // End of the ZIP's central directory (signature 0x06054b50), searched from the end
      let eocd = -1;
      for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
        if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
      }
      if (eocd < 0) return null;
      const entries = view.getUint16(eocd + 10, true);
      let p = view.getUint32(eocd + 16, true);
      for (let n = 0; n < entries; n++) {
        if (view.getUint32(p, true) !== 0x02014b50) return null;
        const method = view.getUint16(p + 10, true);
        const compSize = view.getUint32(p + 20, true);
        const nameLen = view.getUint16(p + 28, true);
        const extraLen = view.getUint16(p + 30, true);
        const commentLen = view.getUint16(p + 32, true);
        const localOffset = view.getUint32(p + 42, true);
        const fileName = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen));
        if (fileName === `word/document.xml`) {
          const lNameLen = view.getUint16(localOffset + 26, true);
          const lExtraLen = view.getUint16(localOffset + 28, true);
          const start = localOffset + 30 + lNameLen + lExtraLen;
          const data = bytes.subarray(start, start + compSize);
          let xml;
          if (method === 0) {
            xml = new TextDecoder().decode(data);
          } else if (method === 8 && typeof DecompressionStream === `function`) {
            const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream(`deflate-raw`));
            xml = await new Response(stream).text();
          } else {
            return null;
          }
          return docxXmlToText(xml);
        }
        p += 46 + nameLen + extraLen + commentLen;
      }
      return null;
    }

    function docxXmlToText(xml) {
      const doc = new DOMParser().parseFromString(xml, `application/xml`);
      if (doc.getElementsByTagName(`parsererror`).length) return null;
      const W = `http://schemas.openxmlformats.org/wordprocessingml/2006/main`;
      const paragraphs = Array.from(doc.getElementsByTagNameNS(W, `p`));
      return paragraphs.map(par => {
        let line = ``;
        const walk = node => {
          node.childNodes.forEach(child => {
            if (child.nodeType !== 1) return;
            if (child.namespaceURI === W && child.localName === `t`) line += child.textContent;
            else if (child.namespaceURI === W && child.localName === `tab`) line += `\t`;
            else if (child.namespaceURI === W && (child.localName === `br` || child.localName === `cr`)) line += `\n`;
            else if (child.namespaceURI === W && child.localName === `p`) return; // nested paragraphs are visited on their own
            else walk(child);
          });
        };
        walk(par);
        return line;
      }).join(`\n`);
    }

    // -------------------------------------------------------------------------
    // Masking
    // -------------------------------------------------------------------------
    const MASK_EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/gi;
    const MASK_LINK = /\b(?:https?:\/\/|www\.)[^\s<>"']*[^\s<>"'.,;:!?)\]]/gi;
    const MASK_PHONE = /(?:\+|\b00)?\(?\d[\d\s().-]{6,}\d\b/g;

    // Rejects numbers that look like dates, year ranges, amounts or percentages.
    function looksLikePhone(match, text, index) {
      const digits = match.replace(/\D/g, ``);
      if (digits.length < 8 || digits.length > 15) return false;
      const trimmed = match.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;                  // 2026-11-23
      if (/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/.test(trimmed)) return false;   // 23/11/2026, 23.11.2026
      if (/^\d{4}\s*[-–]\s*\d{4}$/.test(trimmed)) return false;               // 2025-2026
      if (/^\d{1,3}(?:[.,\s]\d{3})+$/.test(trimmed) && !/^0/.test(trimmed)) return false; // 12.500.000 · 1 250 000
      // Phone numbers start with +, 00, 0 (French/European national format) or "(",
      // or follow the US 555-123-4567 pattern. Anything else is probably a figure.
      if (!/^(?:\+|00|0|\()/.test(trimmed) && !/^\d{3}[-.\s]\d{3}[-.\s]\d{4}$/.test(trimmed)) return false;
      const before = text.slice(Math.max(0, index - 2), index);
      const after = text.slice(index + match.length, index + match.length + 2);
      if (/[€$£]\s?$/.test(before) || /^\s?(?:%|€|\$|£|k\b|m\b|bn\b)/i.test(after)) return false;
      return true;
    }

    function parseMaskNames(raw) {
      const seen = new Set();
      return String(raw || ``).split(/[,;\n]/).map(n => n.trim()).filter(n => {
        const key = n.toLowerCase();
        if (n.length < 2 || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    function escapeRegExp(s) {
      return s.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`);
    }

    // Finds everything to replace. Earlier kinds win where matches overlap.
    function findMaskMatches(text, names) {
      const found = [];
      const add = (re, kind, label, check) => {
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(text)) !== null) {
          if (!m[0]) { re.lastIndex++; continue; }
          if (check && !check(m[0], text, m.index)) continue;
          found.push({ start: m.index, end: m.index + m[0].length, kind: kind, label: label });
        }
      };
      add(MASK_EMAIL, `email`, `[EMAIL]`);
      add(MASK_LINK, `link`, `[LINK]`);
      add(MASK_PHONE, `phone`, `[PHONE]`, looksLikePhone);
      // Names: numbered in list order; longer names are matched first so "Acme Corp" beats "Acme".
      names.map((n, i) => ({ n: n, label: `[NAME ${i + 1}]` }))
        .sort((a, b) => b.n.length - a.n.length)
        .forEach(({ n, label }) => add(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(n)}(?![\\p{L}\\p{N}])`, `giu`), `name`, label));
      const kept = [];
      found.forEach(f => {
        if (!kept.some(k => f.start < k.end && k.start < f.end)) kept.push(f);
      });
      return kept.sort((a, b) => a.start - b.start);
    }

    function buildMasking(text, names) {
      const matches = findMaskMatches(text, names);
      let masked = ``;
      let preview = ``;
      let pos = 0;
      matches.forEach(m => {
        masked += text.slice(pos, m.start) + m.label;
        preview += escapeHtml(text.slice(pos, m.start)) + `<mark class="mask-hit">${escapeHtml(m.label)}</mark>`;
        pos = m.end;
      });
      masked += text.slice(pos);
      preview += escapeHtml(text.slice(pos));
      const counts = { email: 0, phone: 0, link: 0, name: 0 };
      matches.forEach(m => { counts[m.kind] += 1; });
      return { masked: masked, preview: preview, counts: counts };
    }

    // "2 emails, 1 phone number, 1 link and 3 names will be replaced."
    function maskingSummary(counts) {
      const parts = [
        [counts.email, `email`, `emails`],
        [counts.phone, `phone number`, `phone numbers`],
        [counts.link, `link`, `links`],
        [counts.name, `name`, `names`]
      ].filter(([n]) => n > 0).map(([n, one, many]) => `${n} ${n === 1 ? one : many}`);
      if (!parts.length) return `No emails, phone numbers, links or listed names were found.`;
      const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(`, `)} and ${parts[parts.length - 1]}`;
      return `${list} will be replaced.`;
    }

    function updateMaskingPreview() {
      const box = document.getElementById(`input-workplace-text`);
      const namesEl = document.getElementById(`input-mask-names`);
      const result = buildMasking(box ? box.value : ``, parseMaskNames(namesEl ? namesEl.value : ``));
      const preview = document.getElementById(`masking-preview`);
      if (preview) preview.innerHTML = result.preview;
      const summary = document.getElementById(`masking-summary`);
      if (summary) summary.textContent = maskingSummary(result.counts);
      return result;
    }

    function openMaskingPreview() {
      const panel = document.getElementById(`masking-panel`);
      if (!panel) return;
      panel.hidden = false;
      updateMaskingPreview();
      const names = document.getElementById(`input-mask-names`);
      if (names) names.focus();
    }

    function closeMaskingPreview() {
      const panel = document.getElementById(`masking-panel`);
      if (panel) panel.hidden = true;
    }

    function applyMasking() {
      const result = updateMaskingPreview();
      putTextInWorkplaceBox(result.masked);
      closeMaskingPreview();
    }
