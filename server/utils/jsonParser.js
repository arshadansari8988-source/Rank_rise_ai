function stripFencesAndJunk(rawText) {
  let s = String(rawText || '').replace(/^\uFEFF/, '').trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  const firstBrace = s.indexOf('{');
  const firstBracket = s.indexOf('[');
  let startIdx = -1;
  let endIdx = -1;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIdx = firstBrace;
    endIdx = s.lastIndexOf('}');
  } else if (firstBracket !== -1) {
    startIdx = firstBracket;
    endIdx = s.lastIndexOf(']');
  }

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return s.substring(startIdx, endIdx + 1);
  }
  if (startIdx !== -1) {
    return s.substring(startIdx);
  }
  return s;
}

function repairJsonString(str) {
  // 1. Normalize smart quotes
  let s = str.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'");

  // 2. Escape invalid backslash escapes (not ", \, /, b, f, n, r, t, or uXXXX)
  s = s.replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\');

  // 3. Escape raw newlines/carriage returns/tabs inside string literals
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      out += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      out += ch;
      continue;
    }
    if (inString) {
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') { out += '\\r'; continue; }
      if (ch === '\t') { out += '\\t'; continue; }
    }
    out += ch;
  }

  // 4. Remove trailing commas before } or ]
  out = out.replace(/,\s*([}\]])/g, '$1');
  return out;
}

function salvageTruncatedQuestions(repaired) {
  const qKeyIdx = repaired.indexOf('"questions"');
  if (qKeyIdx === -1) return null;
  const arrStart = repaired.indexOf('[', qKeyIdx);
  if (arrStart === -1) return null;

  const questions = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let objStart = -1;

  for (let i = arrStart + 1; i < repaired.length; i++) {
    const ch = repaired[i];
    if (escaped) { escaped = false; continue; }
    if (ch === '\\') { escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;

    if (ch === '{') {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && objStart !== -1) {
        const objStr = repaired.slice(objStart, i + 1);
        try {
          questions.push(JSON.parse(objStr));
        } catch {
          // skip malformed object
        }
        objStart = -1;
      }
    }
  }

  if (questions.length === 0) return null;
  return {
    title: 'Practice Test',
    questions,
    partial: true,
  };
}

export function parseJsonSafely(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('The AI response was invalid. Please try again.');
  }

  const candidate = stripFencesAndJunk(rawText);

  // Layer 2: Direct parse
  try {
    return JSON.parse(candidate);
  } catch {
    // proceed to repair
  }

  // Layer 3: Repair pass
  const repaired = repairJsonString(candidate);
  try {
    return JSON.parse(repaired);
  } catch {
    // proceed to salvage
  }

  // Layer 4: Truncation salvage
  const salvaged = salvageTruncatedQuestions(repaired);
  if (salvaged) {
    return salvaged;
  }

  console.error('parseJsonSafely failed. Raw length:', rawText.length, 'Snippet:', rawText.slice(0, 300));
  throw new Error('The AI response was invalid. Please try again.');
}
