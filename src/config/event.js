export const FEST_NAME = 'TechAlfa 2.0'
export const TAGLINE = 'Think Beyond. Build Beyond.'
export const DATES = '29–31 Jan 2027'
export const EVENT_YEAR = 2027
export const VENUE = 'Ramdeobaba University, Nagpur'
export const ORGANIZER_SHORT = 'TechAlfa India'
export const EVENT_START_ISO = '2027-01-29T09:00:00+05:30'
export const PRIZE_POOL = 100000
export const PRIZE_SPLIT = [50000, 30000, 10000, 6000, 4000]
export const HACKATHON_TEAM_MIN = 1
export const HACKATHON_TEAM_MAX = 5
export const HACKATHON_FEE = 1000
export const HACKATHON_START = '2027-01-30T09:00:00+05:30'
export const HACKATHON_END = '2027-01-31T13:00:00+05:30'
export const HACKATHON_DURATION_LABEL = '24-Hour'
export const HACKATHON_EXPECTED_TEAMS = '300+'
export const WORKSHOP_EARLY_BIRD = 899
export const WORKSHOP_EARLY_BIRD_UNTIL = '2026-12-31T23:59:59+05:30'
export const WORKSHOP_REGULAR = 1000
export const WORKSHOP_TOPICS = ['Artificial Intelligence', 'Agentic AI', 'Data Science']

export function getWorkshopPrice(now = new Date()) {
  return now.getTime() <= new Date(WORKSHOP_EARLY_BIRD_UNTIL).getTime()
    ? WORKSHOP_EARLY_BIRD
    : WORKSHOP_REGULAR
}
