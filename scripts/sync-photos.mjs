#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import exifr from "exifr";
import sharp from "sharp";

const SUPPORTED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".tif",
  ".tiff",
  ".heic",
  ".avif",
]);

const MAX_LONGEST_EDGE = 2400;
const WEBP_QUALITY = 84;

const ASPECT_PRESETS = [
  { ratio: 4 / 5, aspect: "aspect-[4/5]", spanClass: "md:col-span-4" },
  { ratio: 1, aspect: "aspect-square", spanClass: "md:col-span-5" },
  { ratio: 4 / 3, aspect: "aspect-[4/3]", spanClass: "md:col-span-6" },
  { ratio: 3 / 2, aspect: "aspect-[3/2]", spanClass: "md:col-span-7" },
  { ratio: 16 / 10, aspect: "aspect-[16/10]", spanClass: "md:col-span-7" },
  { ratio: 16 / 9, aspect: "aspect-[16/9]", spanClass: "md:col-span-8" },
];

const FOLDER_SERIES_MAP = new Map([
  ["artbelleza", "ArtBelleza"],
  ["mizraab", "Mizraab"],
  ["portraits", "Portraits"],
  ["street", "Street"],
  ["monochrome", "Monochrome"],
  ["light", "Street"],
  ["flower", "Street"],
  ["travel", "Travel"],
  ["nainital", "Travel"],
  ["delhi", "Travel"],
  ["humayun tomb", "Travel"],
  ["agra", "Travel"],
  ["aligarh", "Travel"],
]);

const SUBFOLDER_OVERRIDES = [
  { prefix: "aligarh/student", series: "Street", location: "AMU Campus, Aligarh" },
  { prefix: "aligarh/amu", series: "Travel", location: "AMU Campus, Aligarh" },
  { prefix: "agra/taj mahal", series: "Travel", location: "Taj Mahal, Agra" },
  { prefix: "agra", series: "Travel", location: "Agra, India" },
  { prefix: "aligarh", series: "Travel", location: "Aligarh, India" },
  { prefix: "nainital", series: "Travel", location: "Nainital, Uttarakhand" },
  { prefix: "humayun tomb", series: "Travel", location: "Humayun's Tomb, New Delhi" },
  { prefix: "delhi", series: "Travel", location: "New Delhi, India" },
  { prefix: "artbelleza", series: "ArtBelleza", location: "ArtBelleza, AMU Aligarh" },
  { prefix: "mizraab", series: "Mizraab", location: "Mizraab, AMU Aligarh" },
  { prefix: "portraits", series: "Portraits", location: "Uttar Pradesh, India" },
  { prefix: "street", series: "Street", location: "India" },
  { prefix: "monochrome", series: "Monochrome", location: "India" },
  { prefix: "light", series: "Street", location: "Field Study, India" },
  { prefix: "flower", series: "Street", location: "Botanical Study, India" },
];

async function collectImageFiles(dir, baseDir = dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const collected = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collected.push(...(await collectImageFiles(fullPath, baseDir)));
    } else if (
      entry.isFile() &&
      SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())
    ) {
      const relativePath = path.relative(baseDir, fullPath);
      const normalizedRel = relativePath.split(path.sep).join("/").toLowerCase();
      const topFolder = relativePath.split(path.sep)[0]?.toLowerCase() ?? "";
      const dirPart = path.dirname(relativePath);
      const override = SUBFOLDER_OVERRIDES.find(
        (rule) =>
          normalizedRel === rule.prefix ||
          normalizedRel.startsWith(`${rule.prefix}/`)
      );

      collected.push({
        filename: entry.name,
        relativePath,
        dirPart: dirPart === "." ? "" : dirPart,
        filePath: fullPath,
        inferredSeries:
          override?.series ?? FOLDER_SERIES_MAP.get(topFolder) ?? null,
        inferredLocation: override?.location ?? "India",
      });
    }
  }

  return collected.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

function slugifySegment(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildOutputFilename(relativePath) {
  const ext = path.extname(relativePath);
  const withoutExt = relativePath.slice(0, relativePath.length - ext.length);
  const parts = withoutExt
    .split(path.sep)
    .map(slugifySegment)
    .filter(Boolean);
  return `${parts.join("-") || "frame"}.webp`;
}

function formatTitleFromFilename(filename, inferredLocation) {
  const base = path.basename(filename, path.extname(filename));
  const timestampMatch = base.match(/^(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})/);
  if (timestampMatch) {
    const [, year, month, day, hour, minute] = timestampMatch;
    const prefix = inferredLocation && inferredLocation !== "India"
      ? inferredLocation.split(",")[0]
      : "Archive";
    return `${prefix} Study (${year}-${month}-${day} ${hour}:${minute})`;
  }

  const cleaned = base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "Untitled Study";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatCamera(make, model) {
  const cleanMake = typeof make === "string" ? make.trim() : "";
  const cleanModel = typeof model === "string" ? model.trim() : "";

  if (!cleanMake && !cleanModel) return "Digital Archive";
  if (!cleanMake) return cleanModel;
  if (!cleanModel) return cleanMake;

  if (cleanModel.toLowerCase().startsWith(cleanMake.toLowerCase())) {
    return cleanModel;
  }
  const normalizedMake =
    cleanMake.toLowerCase() === "samsung" ? "Samsung" : cleanMake;
  return `${normalizedMake} ${cleanModel}`;
}

function formatFocalLength(focalLength) {
  if (
    typeof focalLength !== "number" ||
    !Number.isFinite(focalLength) ||
    focalLength <= 0
  ) {
    return null;
  }
  const rounded = Number.isInteger(focalLength)
    ? focalLength
    : Number(focalLength.toFixed(1));
  return `${rounded}mm`;
}

function formatLens(exif, focalLengthStr) {
  const rawLens = exif?.LensModel || exif?.Lens || exif?.LensSpec;
  if (typeof rawLens === "string" && rawLens.trim()) {
    const trimmed = rawLens
      .trim()
      .replace(/^Samsung\s+Galaxy\s+S\d+\s+Ultra\s+Rear\s+/i, "")
      .replace(/\s+Camera$/i, "")
      .trim();
    if (focalLengthStr && !/\d+\s*mm/i.test(trimmed)) {
      return `${focalLengthStr} ${trimmed}`;
    }
    return trimmed;
  }
  return focalLengthStr || "Prime / Telephoto Optic";
}

function formatAperture(fNumber) {
  if (
    typeof fNumber !== "number" ||
    !Number.isFinite(fNumber) ||
    fNumber <= 0
  ) {
    return null;
  }
  if (Number.isInteger(fNumber)) {
    return `f/${fNumber}.0`;
  }
  return `f/${Number(fNumber.toFixed(1))}`;
}

function formatShutterSpeed(exposureTime) {
  if (
    typeof exposureTime !== "number" ||
    !Number.isFinite(exposureTime) ||
    exposureTime <= 0
  ) {
    return null;
  }
  if (exposureTime < 1) {
    const denominator = Math.round(1 / exposureTime);
    return `1/${denominator}s`;
  }
  const rounded = Number.isInteger(exposureTime)
    ? exposureTime
    : Number(exposureTime.toFixed(1));
  return `${rounded}s`;
}

function formatIso(isoValue) {
  const raw = Array.isArray(isoValue) ? isoValue[0] : isoValue;
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) {
    return null;
  }
  return `ISO ${Math.round(raw)}`;
}

function inferAspectAndSpan(width, height, orientation) {
  if (
    typeof width !== "number" ||
    typeof height !== "number" ||
    width <= 0 ||
    height <= 0
  ) {
    return { aspect: "aspect-[3/2]", spanClass: "md:col-span-6" };
  }

  let w = width;
  let h = height;
  if (typeof orientation === "number" && orientation >= 5 && orientation <= 8) {
    [w, h] = [h, w];
  }

  const ratio = w / h;
  let best = ASPECT_PRESETS[0];
  let smallestDiff = Math.abs(ratio - best.ratio);

  for (const preset of ASPECT_PRESETS.slice(1)) {
    const diff = Math.abs(ratio - preset.ratio);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      best = preset;
    }
  }

  return { aspect: best.aspect, spanClass: best.spanClass };
}

function formatYear(exif, stats) {
  const dateVal = exif?.DateTimeOriginal || exif?.CreateDate || stats.mtime;
  const date = dateVal instanceof Date ? dateVal : new Date(dateVal);
  if (!Number.isNaN(date.getTime())) {
    return String(date.getFullYear());
  }
  return String(new Date().getFullYear());
}

function formatEntry(entry) {
  const lines = [
    "  {",
    `    id: ${entry.id},`,
    `    frameCode: ${JSON.stringify(entry.frameCode)},`,
    `    title: ${JSON.stringify(entry.title)},`,
    `    series: ${JSON.stringify(entry.series)},`,
    `    location: ${JSON.stringify(entry.location)},`,
    `    year: ${JSON.stringify(entry.year)},`,
    `    aspect: ${JSON.stringify(entry.aspect)},`,
    `    spanClass: ${JSON.stringify(entry.spanClass)},`,
    `    camera: ${JSON.stringify(entry.camera)},`,
    `    lens: ${JSON.stringify(entry.lens)},`,
    `    settings: ${JSON.stringify(entry.settings)},`,
    `    story: ${JSON.stringify(entry.story)},`,
    `    url: ${JSON.stringify(entry.url)},`,
    "  },",
  ];
  return lines.join("\n");
}

function parseExistingPhotosMeta(source) {
  const idMatches = [...source.matchAll(/\bid:\s*(\d+)\s*,/g)];
  const maxId = idMatches.length
    ? Math.max(...idMatches.map((m) => Number.parseInt(m[1], 10)))
    : 0;

  const existingUrls = new Set(
    [...source.matchAll(/\burl:\s*["']([^"']+)["']/g)].map((m) => m[1])
  );

  return { maxId, existingUrls };
}

async function run() {
  const args = new Set(process.argv.slice(2));
  if (args.has("--help") || args.has("-h")) {
    console.log(`Usage: node scripts/sync-photos.mjs [options]

Scans raw-photos/ (including subfolders like ArtBelleza/, Mizraab/, Portraits/, Nainital/, Delhi/, Agra/, Aligarh/, light/, Flower/):
  1. Infers series & location from subfolder path and focal length EXIF
  2. Resizes each image to ${MAX_LONGEST_EDGE}px on the longest edge and converts to WebP (quality: ${WEBP_QUALITY}) in public/photos/
  3. Appends new typed entries to src/data/photos.ts without duplicating already-synced files

Options:
  --dry-run  Preview extracted metadata and TypeScript entries without writing files
  --help     Show this help message
`);
    return;
  }

  const dryRun = args.has("--dry-run");
  const rootDir = process.cwd();
  const rawDir = path.join(rootDir, "raw-photos");
  const publicPhotosDir = path.join(rootDir, "public", "photos");
  const photosDataPath = path.join(rootDir, "src", "data", "photos.ts");

  await fs.mkdir(rawDir, { recursive: true });

  const imageFiles = await collectImageFiles(rawDir);

  if (imageFiles.length === 0) {
    console.log(
      `No images found in ${rawDir}.\nDrop JPEG/PNG/WebP/TIFF/HEIC/AVIF files into raw-photos/ and re-run \`npm run sync-photos\`.`
    );
    return;
  }

  const existingSource = await fs.readFile(photosDataPath, "utf8");
  const { maxId, existingUrls } = parseExistingPhotosMeta(existingSource);

  if (!dryRun) {
    await fs.mkdir(publicPhotosDir, { recursive: true });
  }

  let nextId = maxId;
  const newEntries = [];
  let skippedCount = 0;
  let failedCount = 0;

  for (const {
    filename,
    relativePath,
    filePath,
    inferredSeries,
    inferredLocation,
  } of imageFiles) {
    const outputFilename = buildOutputFilename(relativePath);
    const publicUrl = `/photos/${outputFilename}`;

    if (existingUrls.has(publicUrl)) {
      skippedCount++;
      continue;
    }

    const stats = await fs.stat(filePath);

    let exif = {};
    try {
      exif =
        (await exifr.parse(filePath, {
          tiff: true,
          exif: true,
          ifd0: true,
          gps: false,
        })) || {};
    } catch (err) {
      console.warn(
        `Warning: Failed to parse EXIF for ${relativePath}: ${err.message}`
      );
    }

    let sourceWidth = exif?.ExifImageWidth || exif?.ImageWidth;
    let sourceHeight = exif?.ExifImageHeight || exif?.ImageHeight;
    let orientation = exif?.Orientation;

    if (!dryRun) {
      try {
        const destPath = path.join(publicPhotosDir, outputFilename);
        const imagePipeline = sharp(filePath).rotate();
        const info = await imagePipeline
          .resize({
            width: MAX_LONGEST_EDGE,
            height: MAX_LONGEST_EDGE,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: WEBP_QUALITY })
          .toFile(destPath);

        sourceWidth = info.width;
        sourceHeight = info.height;
        orientation = undefined;
        console.log(
          `Optimized: ${relativePath} -> public/photos/${outputFilename} (${info.width}x${info.height}, ${(info.size / 1024).toFixed(1)} KB)`
        );
      } catch (err) {
        failedCount++;
        console.warn(
          `Skipped ${relativePath}: Sharp optimization failed (${err.message})`
        );
        continue;
      }
    }

    nextId += 1;
    const frameCode = `${String(nextId).padStart(2, "0")}A`;
    const camera = formatCamera(exif.Make, exif.Model);
    const focalLengthNum = exif.FocalLengthIn35mmFormat ?? exif.FocalLength;
    const focalLength = formatFocalLength(focalLengthNum);
    const lens = formatLens(exif, focalLength);
    const aperture = formatAperture(exif.FNumber ?? exif.ApertureValue);
    const shutterSpeed = formatShutterSpeed(exif.ExposureTime);
    const iso = formatIso(exif.ISO ?? exif.ISOSpeedRatings);

    const series =
      inferredSeries ??
      (typeof focalLengthNum === "number" && focalLengthNum >= 60
        ? "Street"
        : "Travel");

    const telemetryParts = [
      focalLength && !lens.includes(focalLength) ? focalLength : null,
      shutterSpeed,
      aperture,
      iso,
    ].filter(Boolean);

    const settings =
      telemetryParts.length > 0 ? telemetryParts.join(" · ") : "Natural Light";
    const { aspect, spanClass } = inferAspectAndSpan(
      sourceWidth,
      sourceHeight,
      orientation
    );
    const year = formatYear(exif, stats);

    existingUrls.add(publicUrl);
    newEntries.push({
      id: nextId,
      frameCode,
      title: formatTitleFromFilename(filename, inferredLocation),
      series,
      location: inferredLocation,
      year,
      aspect,
      spanClass,
      camera,
      lens,
      settings,
      story: "Field note pending curation.",
      url: publicUrl,
    });
  }

  if (newEntries.length === 0) {
    console.log(
      `All ${skippedCount} image(s) in raw-photos/ are already synced in src/data/photos.ts${
        failedCount > 0 ? ` (${failedCount} failed)` : ""
      }.`
    );
    return;
  }

  const formattedEntries = newEntries.map(formatEntry).join("\n");

  if (dryRun) {
    console.log("// Dry run — new entries to append to src/data/photos.ts:\n");
    console.log(formattedEntries);
    if (skippedCount > 0) {
      console.log(`\n// Skipped ${skippedCount} already-synced file(s).`);
    }
    return;
  }

  const closingMarker = "\n];";
  const insertPos = existingSource.lastIndexOf(closingMarker);
  if (insertPos === -1) {
    throw new Error("Could not locate closing `];` in src/data/photos.ts");
  }

  const updatedSource =
    existingSource.slice(0, insertPos) +
    "\n" +
    formattedEntries +
    existingSource.slice(insertPos);

  await fs.writeFile(photosDataPath, updatedSource, "utf8");
  console.log(
    `Appended ${newEntries.length} new entry(ies) to src/data/photos.ts${
      skippedCount > 0 ? ` (skipped ${skippedCount} already-synced)` : ""
    }${failedCount > 0 ? ` (${failedCount} failed)` : ""}.`
  );
}

run().catch((error) => {
  console.error("sync-photos failed:", error);
  process.exit(1);
});
