const hodPlannerByClass = {};
const subscribers = new Set();

const normalizeClassName = (className = "") => {
  const text = className.trim();
  const match = text.match(/class\s*(\d+)/i);

  if (!match) {
    return text.toLowerCase();
  }

  return `class-${match[1]}`;
};

const clone = (value) => JSON.parse(JSON.stringify(value));

export const saveHodPlannerForClass = (className, planner) => {
  const key = normalizeClassName(className);
  if (!key || !planner) {
    return;
  }

  hodPlannerByClass[key] = clone(planner);
  subscribers.forEach((listener) => listener(key, clone(planner)));
};

export const getHodPlannerForClass = (className) => {
  const key = normalizeClassName(className);
  if (!key || !hodPlannerByClass[key]) {
    return null;
  }

  return clone(hodPlannerByClass[key]);
};

export const subscribeToHodPlannerUpdates = (listener) => {
  subscribers.add(listener);

  return () => {
    subscribers.delete(listener);
  };
};
