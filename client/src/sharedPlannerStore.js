const hodPlannerByClass = {};
const subscribers = new Set();
const teacherSuggestionsByClass = {};

const normalizeClassName = (className = "") => {
  const text = className.trim();
  const match = text.match(/class\s*(\d+)/i);

  if (!match) {
    return text.toLowerCase();
  }

  return `class-${match[1]}`;
};

const clone = (value) => JSON.parse(JSON.stringify(value));
const normalizeTopicKey = (topic = "") => topic.trim().toLowerCase();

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

export const saveTeacherSuggestionForClass = (className, topic, suggestion) => {
  const classKey = normalizeClassName(className);
  const topicKey = normalizeTopicKey(topic);
  const text = suggestion?.trim();

  if (!classKey || !topicKey || !text) {
    return;
  }

  if (!teacherSuggestionsByClass[classKey]) {
    teacherSuggestionsByClass[classKey] = {};
  }

  teacherSuggestionsByClass[classKey][topicKey] = {
    topic,
    suggestion: text,
    createdAt: new Date().toISOString(),
  };
};

export const getTeacherSuggestionsForClass = (className) => {
  const classKey = normalizeClassName(className);
  if (!classKey || !teacherSuggestionsByClass[classKey]) {
    return {};
  }

  return clone(teacherSuggestionsByClass[classKey]);
};

export const updateTeacherSuggestionStatusForClass = (
  className,
  topic,
  status,
) => {
  const classKey = normalizeClassName(className);
  const topicKey = normalizeTopicKey(topic);

  if (
    !classKey ||
    !topicKey ||
    !teacherSuggestionsByClass[classKey]?.[topicKey]
  ) {
    return;
  }

  teacherSuggestionsByClass[classKey][topicKey] = {
    ...teacherSuggestionsByClass[classKey][topicKey],
    status,
    reviewedAt: new Date().toISOString(),
  };
};
