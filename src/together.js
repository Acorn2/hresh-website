const since = Date.parse('2023-04-27T00:00:00+08:00');
export const togetherDays = Math.floor((Date.now() - since) / 86400000) + 1;
