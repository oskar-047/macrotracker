const DAYS_BASE_URL = "/api/v1/days";

export const daysKeys = {
  all: DAYS_BASE_URL,
  meals: (date: string) => `${DAYS_BASE_URL}/${date}/meals`,
  summary: (date: string) => `${DAYS_BASE_URL}/${date}/summary`,
};
