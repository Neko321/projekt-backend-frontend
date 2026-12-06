const findMemberPosition = (members, memberId) => {
  for (let position = 0; position < members.length; position++) {
    if (members[position].id === memberId) return position;
  }
  return -1;
};

const isChronologicalRange = (openingTime, closingTime) => {
  const openingDate = new Date(openingTime);
  const closingDate = new Date(closingTime);

  if (Number.isNaN(openingDate.getTime()) || Number.isNaN(closingDate.getTime())) {
    return false;
  }

  return openingDate < closingDate;
};

const doesRoomOverlap = (scheduledClasses, roomName, openingTime, closingTime, excludedClassId = null) => {
  const proposedStart = new Date(openingTime);
  const proposedEnd = new Date(closingTime);

  return scheduledClasses.some((classRecord) => {
    if (classRecord.room.toLowerCase() !== roomName.toLowerCase()) return false;
    if (excludedClassId !== null && classRecord.id === excludedClassId) return false;

    const existingStart = new Date(classRecord.startTime);
    const existingEnd = new Date(classRecord.endTime);

    return existingStart < proposedEnd && existingEnd > proposedStart;
  });
};

module.exports = {
  getUserIndexById: findMemberPosition,
  isValidDateRange: isChronologicalRange,
  hasRoomConflict: doesRoomOverlap
};
