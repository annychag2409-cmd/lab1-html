const key = "po-puti.lab7.passenger";

export const readPassengerId = () => localStorage.getItem(key);

export const getPassengerId = () => {
  const existing = readPassengerId();
  if (existing) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(key, id);
  return id;
};
