export type AttendantLoginResponse = {
  refresh: string
  access: string
}

export type EntryResponse = {
  car_number: string
  zone: string
  entry_time: string
}

export type ExitResponse = {
  car_number: string
  zone: string
  entry_time: string
  exit_time: string
  duration: string
}

export type ZoneStatus = {
  zone: string
  capacity: number
  occupied: number
  available: number
}

export type ActiveEntry = {
  car_number: string
  zone: string
  entry_time: string
}

export type ApiError = {
  error?: string
  detail?: string
  non_field_errors?: string[]
}

export type Tokens = {
  access: string
  refresh: string
}

export type ExitHistoryItem = {
  car_number: string
  zone: string
  exit_time: string
  duration: string
}
