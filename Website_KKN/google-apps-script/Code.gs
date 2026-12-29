/**
 * INTEGRASI PRODUK WARGA / UMKM - KKN DESA CIPAINGEUN
 *
 * Google Form questions must use these exact titles:
 * Nama Produk, Kategori, Harga, Deskripsi, Nama Penjual,
 * Nomor WhatsApp, Alamat, Foto Produk.
 *
 * Setup:
 * 1. Link the Form to a Google Sheet.
 * 2. Open Extensions > Apps Script from that Sheet and paste this file.
 * 3. Run setupProduk() once and approve permissions.
 * 4. Deploy as Web app, Execute as Me, Who has access Anyone.
 * 5. Copy the Web App URL to assets/js/config.js.
 *
 * Only rows with Status = Disetujui are returned to the website.
 */

const CONFIG = {
  preferredSheetName: "Produk",
  approvedStatus: "disetujui",
  formHeaders: [
    "Nama Produk", "Kategori", "Harga", "Deskripsi", "Nama Penjual",
    "Nomor WhatsApp", "Alamat", "Foto Produk"
  ],
  adminHeaders: ["ID Produk", "Status", "Catatan Admin", "Diperbarui Pada"]
};

function doGet(e) {
  const action = String((e && e.parameter && e.parameter.action) || "products").toLowerCase();
  const payload = action === "health"
    ? {ok: true, service: "kkn-products", time: new Date().toISOString()}
    : {ok: true, products: getApprovedProducts_()};
  const callback = String((e && e.parameter && e.parameter.callback) || "").trim();
  if (callback) {
    if (!/^[A-Za-z_$][\w$]*$/.test(callback)) throw new Error("Callback tidak valid");
    return ContentService.createTextOutput(`${callback}(${JSON.stringify(payload)});`)
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return jsonResponse_(payload);
}

function setupProduk() {
  const sheet = getProductSheet_();
  const map = ensureColumns_(sheet);
  applyStatusValidation_(sheet, map);
  sheet.setFrozenRows(1);
  SpreadsheetApp.flush();
  Logger.log("Sheet siap: " + sheet.getName());
}

function getApprovedProducts_() {
  const sheet = getProductSheet_();
  const map = ensureColumns_(sheet);
  const values = sheet.getDataRange().getDisplayValues();
  if (values.length < 2) return [];

  const products = [];
  for (let i = 1; i < values.length; i += 1) {
    const row = values[i];
    if (normalize_(getCell_(row, map, "Status")) !== CONFIG.approvedStatus) continue;
    const name = getCell_(row, map, "Nama Produk").trim();
    if (!name) continue;
    const images = makeImageUrls_(getCell_(row, map, "Foto Produk"));
    products.push({
      id: getCell_(row, map, "ID Produk") || `produk-${i}`,
      name: name,
      category: getCell_(row, map, "Kategori"),
      price: getCell_(row, map, "Harga"),
      description: getCell_(row, map, "Deskripsi"),
      sellerName: getCell_(row, map, "Nama Penjual"),
      sellerWhatsapp: getCellAny_(row, map, ["Nomor WhatsApp", "No WhatsApp", "Nomor WA", "No. WhatsApp", "No. WA", "WhatsApp"]),
      sellerAddress: getCell_(row, map, "Alamat"),
      image: images[0] || "",
      images: images
    });
  }
  return products;
}

function getProductSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = spreadsheet.getSheets();
  let bestSheet = null;
  let bestScore = -1;

  for (let i = 0; i < sheets.length; i += 1) {
    const width = Math.max(sheets[i].getLastColumn(), 1);
    const headers = sheets[i].getRange(1, 1, 1, width).getDisplayValues()[0];
    const matchedHeaders = CONFIG.formHeaders.filter(header => headers.indexOf(header) !== -1).length;
    if (matchedHeaders === 0) continue;

    // Prefer the real Form response tab when it contains actual product data.
    // A manually-created Sheet1 may contain only admin columns or a test status.
    const hasResponses = sheets[i].getLastRow() > 1;
    let productDataCount = 0;
    if (hasResponses) {
      const firstDataRow = sheets[i].getRange(2, 1, 1, width).getDisplayValues()[0];
      productDataCount = CONFIG.formHeaders.reduce((count, header) => {
        const index = headers.indexOf(header);
        return count + (index !== -1 && String(firstDataRow[index] || "").trim() ? 1 : 0);
      }, 0);
    }
    const isPreferredName = sheets[i].getName() === CONFIG.preferredSheetName;
    const score = matchedHeaders * 10 + productDataCount * 10000 + (hasResponses ? 1000 : 0) + (isPreferredName ? 1 : 0);
    if (score > bestScore) {
      bestSheet = sheets[i];
      bestScore = score;
    }
  }

  if (bestSheet) return bestSheet;

  const sheet = sheets[0] || spreadsheet.insertSheet(CONFIG.preferredSheetName);
  if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, CONFIG.formHeaders.length).setValues([CONFIG.formHeaders]);
  return sheet;
}

function ensureColumns_(sheet) {
  let headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getDisplayValues()[0].map(String);
  CONFIG.formHeaders.concat(CONFIG.adminHeaders).forEach(header => {
    if (headers.indexOf(header) === -1) {
      sheet.getRange(1, headers.length + 1).setValue(header);
      headers.push(header);
    }
  });
  const map = {};
  headers.forEach((header, index) => { map[header] = index; });
  const rowCount = sheet.getLastRow();
  if (rowCount > 1) {
    const data = sheet.getRange(2, 1, rowCount - 1, headers.length).getValues();
    let changed = false;
    data.forEach(row => {
      if (!row[map["ID Produk"]]) { row[map["ID Produk"]] = Utilities.getUuid(); changed = true; }
      if (!row[map["Status"]]) { row[map["Status"]] = "Menunggu"; changed = true; }
      if (!row[map["Diperbarui Pada"]]) { row[map["Diperbarui Pada"]] = new Date(); changed = true; }
    });
    if (changed) sheet.getRange(2, 1, data.length, headers.length).setValues(data);
  }
  return map;
}

function applyStatusValidation_(sheet, map) {
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Menunggu", "Disetujui", "Ditolak"], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, map["Status"] + 1, Math.max(sheet.getMaxRows() - 1, 1), 1).setDataValidation(rule);
}

function getCell_(row, map, header) {
  return map[header] === undefined ? "" : String(row[map[header]] || "");
}

function getCellAny_(row, map, headers) {
  const wanted = headers.map(normalizeHeader_);
  const available = Object.keys(map);
  for (let i = 0; i < available.length; i += 1) {
    if (!wanted.includes(normalizeHeader_(available[i]))) continue;
    const value = getCell_(row, map, available[i]).trim();
    if (value) return value;
  }
  return "";
}

function normalizeHeader_(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalize_(value) { return String(value || "").trim().toLowerCase(); }

function makeImageUrls_(value) {
  const raw = String(value || "").trim();
  if (!raw) return [];
  const images = [];
  const directIds = [...raw.matchAll(/(?:[?&]id=|\/d\/)([a-zA-Z0-9_-]+)/g)].map(match => match[1]);
  const parts = directIds.length ? directIds : raw.split(/,\s*|\n+/);
  parts.forEach(item => {
    const valuePart = item.trim();
    if (!valuePart) return;
    const fileId = directIds.length ? valuePart : extractDriveId_(valuePart);
    if (!fileId) {
      if (/^https?:\/\//i.test(valuePart)) images.push(valuePart);
      return;
    }
    images.push(makeImageSource_(fileId));
  });
  return [...new Set(images)].slice(0, 5);
}

function makeImageSource_(fileId) {
  try {
    const file = DriveApp.getFileById(fileId);
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (sharingError) {
      console.warn("Izin publik foto tidak dapat diubah: " + sharingError.message);
    }

    // Kirim thumbnail sebagai data URL agar browser tidak perlu mengakses Drive langsung.
    const thumbnail = file.getThumbnail();
    const blob = thumbnail || file.getBlob();
    const bytes = blob.getBytes();
    if (bytes.length <= 8 * 1024 * 1024) {
      const mimeType = blob.getContentType() || file.getMimeType() || "image/jpeg";
      return `data:${mimeType};base64,${Utilities.base64Encode(bytes)}`;
    }
  } catch (error) {
    console.warn("Thumbnail foto tidak dapat dibuat: " + error.message);
  }
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1200`;
}

function extractDriveId_(value) {
  const patterns = [/[?&]id=([a-zA-Z0-9_-]+)/, /\/d\/([a-zA-Z0-9_-]+)/, /[-\w]{25,}/];
  for (let i = 0; i < patterns.length; i += 1) {
    const match = value.match(patterns[i]);
    if (match) return match[1] || match[0];
  }
  return "";
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
