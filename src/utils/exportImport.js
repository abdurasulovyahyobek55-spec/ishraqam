import { formatUzPhone } from './phone';

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getDateStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/* ==================== JSON ==================== */

export function exportToJson(categories, contacts) {
  const payload = {
    app: 'hokimiyat-kontaktlar',
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    contacts,
  };
  downloadBlob(
    JSON.stringify(payload, null, 2),
    `hokimiyat-baza-${getDateStamp()}.json`,
    'application/json;charset=utf-8'
  );
}

export function parseJsonBackup(text) {
  const parsed = JSON.parse(text);
  const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
  const contacts = Array.isArray(parsed.contacts) ? parsed.contacts : [];
  if (categories.length === 0 && contacts.length === 0) {
    throw new Error('JSON faylda kategoriyalar yoki kontaktlar topilmadi');
  }
  return normalizeImportedData(categories, contacts);
}

/* ==================== CSV ==================== */

function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCsv(categories, contacts) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const headers = ['id', 'fullName', 'position', 'categoryId', 'categoryName', 'phone', 'note'];
  const rows = [headers.join(',')];

  for (const emp of contacts) {
    const line = [
      csvEscape(emp.id),
      csvEscape(emp.fullName),
      csvEscape(emp.position),
      csvEscape(emp.categoryId),
      csvEscape(catMap.get(emp.categoryId) || ''),
      csvEscape(emp.phone),
      csvEscape(emp.note || ''),
    ].join(',');
    rows.push(line);
  }

  // UTF-8 BOM so Excel opens Cyrillic and Uzbek characters cleanly
  const csvContent = '\uFEFF' + rows.join('\r\n');
  downloadBlob(
    csvContent,
    `hokimiyat-kontaktlar-${getDateStamp()}.csv`,
    'text/csv;charset=utf-8'
  );
}

function parseCsvRows(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

export function parseCsvBackup(text, existingCategories = []) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) {
    throw new Error('CSV fayl bo‘sh yoki noto‘g‘ri formatda');
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const idx = {
    id: header.indexOf('id'),
    fullName: header.findIndex((h) => h === 'fullname' || h === 'full_name' || h === 'fish' || h === 'name'),
    position: header.findIndex((h) => h === 'position' || h === 'lavozim'),
    categoryId: header.findIndex((h) => h === 'categoryid' || h === 'category_id'),
    categoryName: header.findIndex((h) => h === 'categoryname' || h === 'category_name' || h === 'category'),
    phone: header.findIndex((h) => h === 'phone' || h === 'telefon'),
    note: header.findIndex((h) => h === 'note' || h === 'izoh'),
  };

  if (idx.fullName === -1 || idx.phone === -1) {
    throw new Error('CSV ustunlarida fullName va phone bo‘lishi shart');
  }

  const catMap = new Map(existingCategories.map((c) => [c.id, { ...c }]));
  const catByName = new Map(existingCategories.map((c) => [c.name.toLowerCase(), c.id]));
  const contacts = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const fullName = (r[idx.fullName] || '').trim();
    const phoneRaw = (r[idx.phone] || '').trim();
    if (!fullName || !phoneRaw) continue;

    let categoryId = idx.categoryId !== -1 ? (r[idx.categoryId] || '').trim() : '';
    const categoryName = idx.categoryName !== -1 ? (r[idx.categoryName] || '').trim() : '';

    if (!categoryId && categoryName) {
      const existingId = catByName.get(categoryName.toLowerCase());
      if (existingId) {
        categoryId = existingId;
      } else {
        categoryId = `cat-${Date.now()}-${i}`;
        catMap.set(categoryId, {
          id: categoryId,
          name: categoryName,
          color: 'indigo',
          icon: 'Building2',
        });
        catByName.set(categoryName.toLowerCase(), categoryId);
      }
    } else if (categoryId && !catMap.has(categoryId) && categoryName) {
      catMap.set(categoryId, {
        id: categoryId,
        name: categoryName,
        color: 'indigo',
        icon: 'Building2',
      });
    }

    contacts.push({
      id: (idx.id !== -1 && r[idx.id]?.trim()) || `emp-${Date.now()}-${i}`,
      fullName,
      position: idx.position !== -1 ? (r[idx.position] || '').trim() : '',
      categoryId: categoryId || '',
      phone: formatUzPhone(phoneRaw),
      note: idx.note !== -1 ? (r[idx.note] || '').trim() : '',
    });
  }

  return normalizeImportedData(Array.from(catMap.values()), contacts);
}

/* ==================== SQL ==================== */

function sqlEscape(val) {
  if (val === null || val === undefined) return 'NULL';
  const str = String(val)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "''")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n');
  return `'${str}'`;
}

export function exportToSql(categories, contacts) {
  const lines = [
    '-- ============================================================',
    '-- Hokimiyat Kontaktlar Boshqaruvi — SQL Database Backup',
    `-- Exported at: ${new Date().toISOString()}`,
    '-- Compatible with SQLite, PostgreSQL, MySQL',
    '-- ============================================================',
    '',
    'CREATE TABLE IF NOT EXISTS categories (',
    '  id VARCHAR(128) PRIMARY KEY,',
    '  name VARCHAR(255) NOT NULL,',
    '  color VARCHAR(64) NOT NULL,',
    '  icon VARCHAR(64) NOT NULL',
    ');',
    '',
    'CREATE TABLE IF NOT EXISTS contacts (',
    '  id VARCHAR(128) PRIMARY KEY,',
    '  full_name VARCHAR(255) NOT NULL,',
    '  position VARCHAR(255) NOT NULL,',
    '  category_id VARCHAR(128),',
    '  phone VARCHAR(64) NOT NULL,',
    '  note TEXT,',
    '  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL',
    ');',
    '',
  ];

  if (categories.length > 0) {
    lines.push('-- Categories');
    lines.push('INSERT INTO categories (id, name, color, icon) VALUES');
    categories.forEach((cat, idx) => {
      const comma = idx === categories.length - 1 ? ';' : ',';
      lines.push(
        `  (${sqlEscape(cat.id)}, ${sqlEscape(cat.name)}, ${sqlEscape(cat.color || 'indigo')}, ${sqlEscape(cat.icon || 'Building2')})${comma}`
      );
    });
    lines.push('');
  }

  if (contacts.length > 0) {
    lines.push('-- Contacts');
    lines.push('INSERT INTO contacts (id, full_name, position, category_id, phone, note) VALUES');
    contacts.forEach((emp, idx) => {
      const comma = idx === contacts.length - 1 ? ';' : ',';
      lines.push(
        `  (${sqlEscape(emp.id)}, ${sqlEscape(emp.fullName)}, ${sqlEscape(emp.position || '')}, ${sqlEscape(emp.categoryId || null)}, ${sqlEscape(emp.phone)}, ${sqlEscape(emp.note || '')})${comma}`
      );
    });
    lines.push('');
  }

  downloadBlob(
    lines.join('\n'),
    `hokimiyat-baza-${getDateStamp()}.sql`,
    'application/sql;charset=utf-8'
  );
}

/**
 * Strips SQL comments (-- ... and /* ... *\/) while preserving string literals.
 */
function stripSqlComments(sql) {
  let out = '';
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inSingle) {
      out += ch;
      if (ch === '\\' && next !== undefined) {
        out += next;
        i++;
      } else if (ch === "'" && next === "'") {
        out += next;
        i++;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }

    if (inDouble) {
      out += ch;
      if (ch === '"' && next === '"') {
        out += next;
        i++;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }

    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      out += '\n';
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i++;
      out += ' ';
      continue;
    }

    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;

    out += ch;
  }

  return out;
}

/**
 * Splits SQL text into individual statements at top-level semicolons.
 */
function splitSqlStatements(sql) {
  const statements = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inSingle) {
      current += ch;
      if (ch === '\\' && next !== undefined) {
        current += next;
        i++;
      } else if (ch === "'" && next === "'") {
        current += next;
        i++;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }

    if (inDouble) {
      current += ch;
      if (ch === '"' && next === '"') {
        current += next;
        i++;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }

    if (ch === "'") inSingle = true;
    else if (ch === '"') inDouble = true;

    if (ch === ';') {
      if (current.trim()) statements.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) statements.push(current.trim());
  return statements;
}

/**
 * Parses VALUES (...), (...) tuples into arrays of JS values.
 */
function parseValuesTuples(valuesStr) {
  const rows = [];
  let i = 0;
  const len = valuesStr.length;

  const skipWs = () => {
    while (i < len && /\s/.test(valuesStr[i])) i++;
  };

  while (i < len) {
    skipWs();
    if (valuesStr[i] === ',') {
      i++;
      skipWs();
    }
    if (i >= len) break;
    if (valuesStr[i] !== '(') {
      i++;
      continue;
    }
    i++; // skip '('

    const row = [];
    while (i < len) {
      skipWs();
      if (valuesStr[i] === ')') {
        i++;
        break;
      }
      if (valuesStr[i] === ',') {
        i++;
        skipWs();
      }

      if (valuesStr[i] === "'") {
        // Parse SQL string literal
        i++; // skip opening quote
        let str = '';
        while (i < len) {
          const ch = valuesStr[i];
          if (ch === '\\' && i + 1 < len) {
            const esc = valuesStr[i + 1];
            if (esc === 'n') str += '\n';
            else if (esc === 'r') str += '\r';
            else if (esc === 't') str += '\t';
            else str += esc;
            i += 2;
          } else if (ch === "'" && valuesStr[i + 1] === "'") {
            str += "'";
            i += 2;
          } else if (ch === "'") {
            i++;
            break;
          } else {
            str += ch;
            i++;
          }
        }
        row.push(str);
      } else {
        // Parse unquoted token (NULL, number, etc.)
        let token = '';
        while (i < len && valuesStr[i] !== ',' && valuesStr[i] !== ')') {
          token += valuesStr[i];
          i++;
        }
        const trimmed = token.trim();
        if (/^null$/i.test(trimmed)) {
          row.push(null);
        } else if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
          row.push(trimmed);
        } else {
          row.push(trimmed);
        }
      }
    }
    rows.push(row);
  }

  return rows;
}

export function parseSqlBackup(sqlText) {
  const cleaned = stripSqlComments(sqlText);
  const statements = splitSqlStatements(cleaned);

  const categories = [];
  const contacts = [];

  for (const stmt of statements) {
    const match = stmt.match(
      /^INSERT\s+(?:INTO\s+)?(?:[`"\[]?\w+[`"\]]?\.)?[`"\[]?(\w+)[`"\]]?\s*(?:\(([^)]+)\))?\s*VALUES\s*([\s\S]+)$/i
    );
    if (!match) continue;

    const tableName = match[1].toLowerCase();
    const colsRaw = match[2];
    const valuesPart = match[3];

    const cols = colsRaw
      ? colsRaw.split(',').map((c) => c.trim().replace(/^[`"\[]|[`"\]]$/g, '').toLowerCase())
      : null;

    const tuples = parseValuesTuples(valuesPart);

    if (tableName === 'categories') {
      const defaultCols = ['id', 'name', 'color', 'icon'];
      const activeCols = cols || defaultCols;
      for (const tuple of tuples) {
        const obj = {};
        activeCols.forEach((col, idx) => {
          obj[col] = tuple[idx];
        });
        if (obj.name) {
          categories.push({
            id: String(obj.id || `cat-${Date.now()}-${categories.length}`),
            name: String(obj.name),
            color: String(obj.color || 'indigo'),
            icon: String(obj.icon || 'Building2'),
          });
        }
      }
    } else if (tableName === 'contacts') {
      const defaultCols = ['id', 'full_name', 'position', 'category_id', 'phone', 'note'];
      const activeCols = cols || defaultCols;
      for (const tuple of tuples) {
        const obj = {};
        activeCols.forEach((col, idx) => {
          obj[col] = tuple[idx];
        });
        const fullName = obj.full_name ?? obj.fullname ?? obj.name;
        const phone = obj.phone;
        if (fullName && phone) {
          contacts.push({
            id: String(obj.id || `emp-${Date.now()}-${contacts.length}`),
            fullName: String(fullName),
            position: String(obj.position || ''),
            categoryId: obj.category_id ? String(obj.category_id) : obj.categoryid ? String(obj.categoryid) : '',
            phone: formatUzPhone(String(phone)),
            note: obj.note ? String(obj.note) : '',
          });
        }
      }
    }
  }

  if (categories.length === 0 && contacts.length === 0) {
    throw new Error('SQL faylda categories yoki contacts INSERT INTO ma’lumotlari topilmadi');
  }

  return normalizeImportedData(categories, contacts);
}

function normalizeImportedData(categories, contacts) {
  const cleanCategories = categories.map((c, i) => ({
    id: String(c.id || `cat-${Date.now()}-${i}`),
    name: String(c.name || 'Nomsiz bo‘lim'),
    color: String(c.color || 'indigo'),
    icon: String(c.icon || 'Building2'),
  }));

  const validCatIds = new Set(cleanCategories.map((c) => c.id));
  const cleanContacts = contacts.map((e, i) => ({
    id: String(e.id || `emp-${Date.now()}-${i}`),
    fullName: String(e.fullName || e.full_name || 'Nomsiz'),
    position: String(e.position || ''),
    categoryId: e.categoryId && validCatIds.has(String(e.categoryId)) ? String(e.categoryId) : '',
    phone: formatUzPhone(String(e.phone || '')),
    note: String(e.note || ''),
  }));

  return { categories: cleanCategories, contacts: cleanContacts };
}
