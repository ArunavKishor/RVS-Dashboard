const hodPlannerByClass = {};
const subscribers = new Set();
const teacherSuggestionsByClass = {};
const teacherSuggestionSubscribers = new Set();
const assignedTasks = [];
const assignedTaskSubscribers = new Set();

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
const normalizeTeacherName = (teacherName = "") =>
  teacherName.trim().toLowerCase();

const notifyTeacherSuggestionSubscribers = (classKey, topicKey) => {
  const suggestion = teacherSuggestionsByClass[classKey]?.[topicKey];
  if (!suggestion) {
    return;
  }

  teacherSuggestionSubscribers.forEach((listener) =>
    listener(classKey, topicKey, clone(suggestion)),
  );
};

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

  notifyTeacherSuggestionSubscribers(classKey, topicKey);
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

  notifyTeacherSuggestionSubscribers(classKey, topicKey);
};

export const subscribeToTeacherSuggestionUpdates = (listener) => {
  teacherSuggestionSubscribers.add(listener);

  return () => {
    teacherSuggestionSubscribers.delete(listener);
  };
};

export const saveAssignedTask = (task) => {
  if (!task?.teacherName || !task?.title) {
    return;
  }

  assignedTasks.unshift(clone(task));
  assignedTaskSubscribers.forEach((listener) => listener(clone(assignedTasks)));
};

export const updateAssignedTask = (taskId, updates) => {
  if (!taskId || !updates) {
    return;
  }

  const taskIndex = assignedTasks.findIndex((task) => task.id === taskId);
  if (taskIndex === -1) {
    return;
  }

  assignedTasks[taskIndex] = {
    ...assignedTasks[taskIndex],
    ...clone(updates),
  };

  assignedTaskSubscribers.forEach((listener) => listener(clone(assignedTasks)));
};

export const getAllAssignedTasks = () => clone(assignedTasks);

export const getAssignedTasksForTeacher = (teacherName) => {
  const normalizedTeacherName = normalizeTeacherName(teacherName);

  if (!normalizedTeacherName) {
    return [];
  }

  return clone(
    assignedTasks.filter(
      (task) =>
        normalizeTeacherName(task.teacherName) === normalizedTeacherName,
    ),
  );
};

export const subscribeToAssignedTaskUpdates = (listener) => {
  assignedTaskSubscribers.add(listener);

  return () => {
    assignedTaskSubscribers.delete(listener);
  };
};
