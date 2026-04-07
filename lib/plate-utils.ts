export type PlateFormat = "standard" | "bh" | "legacy"

export type PlateParts = {
  format: PlateFormat
  state: string
  rto: string
  series: string
  number: string
}

export type PlateValidationResult = {
  normalized: string
  isValid: boolean
  parts: PlateParts | null
}

const STANDARD_RE = /^([A-Z]{2})(\d{2})([A-Z]{2})(\d{4})$/
const BH_RE = /^BH(\d{2})([A-Z]{2})(\d{4})$/
const LEGACY_RE = /^([A-Z]{2})(\d{1,2})([A-Z]{1,3})(\d{3,4})$/

export function normalizePlateInput(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20)
}

export function parseIndianPlateParts(value: string): PlateParts | null {
  const normalized = normalizePlateInput(value)

  const standard = normalized.match(STANDARD_RE)
  if (standard) {
    return {
      format: "standard",
      state: standard[1],
      rto: standard[2],
      series: standard[3],
      number: standard[4],
    }
  }

  const bh = normalized.match(BH_RE)
  if (bh) {
    return {
      format: "bh",
      state: "BH",
      rto: bh[1],
      series: bh[2],
      number: bh[3],
    }
  }

  const legacy = normalized.match(LEGACY_RE)
  if (legacy) {
    return {
      format: "legacy",
      state: legacy[1],
      rto: legacy[2],
      series: legacy[3],
      number: legacy[4],
    }
  }

  return null
}

export function validateIndianPlate(value: string): PlateValidationResult {
  const normalized = normalizePlateInput(value)
  const parts = parseIndianPlateParts(normalized)

  return {
    normalized,
    isValid: Boolean(parts),
    parts,
  }
}
