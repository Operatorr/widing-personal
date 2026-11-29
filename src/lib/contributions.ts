import data from '../data/contributions.json';

export const generatedAt = data.generatedAt;
export const firstYear = 2017;
export const currentYear = new Date(generatedAt).getUTCFullYear();
export const years = Array.from({ length: currentYear - firstYear + 1 }, (_, index) => firstYear + index);

export const recordsByYear = new Map(years.map(year => [
  year,
  data.days.filter(day => day.date.startsWith(String(year))),
]));
