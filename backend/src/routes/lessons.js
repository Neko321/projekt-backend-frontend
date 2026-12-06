const webFramework = require("express");
const { eq: equals, and: allOf, lt: before, gt: after, sql: query } = require("drizzle-orm");
const { db: database } = require("../db/db");
const { lessons: classTable, registrations: signupTable } = require("../db/schema");
const { auth: verifyIdentity, adminOnly: requireAdmin } = require("../middleware/auth");
const { isValidDateRange: isChronologicalRange } = require("../utilities/utilities");

const routeTable = webFramework.Router();

routeTable.use(verifyIdentity);

// Órák listája és a jelentkezők száma.
routeTable.get("/", async (request, response, forwardError) => {
  try {
    const scheduledClasses = await database.select({
      id: classTable.id,
      subject: classTable.subject,
      teacher: classTable.teacher,
      room: classTable.room,
      startTime: classTable.startTime,
      endTime: classTable.endTime,
      capacity: classTable.capacity,
      booked: query`(select count(*) from registrations where registrations.lesson_id = ${classTable.id})`
    }).from(classTable).orderBy(classTable.startTime);

    const responseClasses = scheduledClasses.map((classRecord) => ({
      ...classRecord,
      booked: Number(classRecord.booked),
      freePlaces: Math.max(0, classRecord.capacity - Number(classRecord.booked))
    }));

    response.json({ success: true, lessons: responseClasses });
  } catch (problem) {
    forwardError(problem);
  }
});

// Új óra létrehozása – kizárólag admin.
routeTable.post("/", requireAdmin, async (request, response, forwardError) => {
  try {
    const {
      subject: courseName,
      teacher: instructorName,
      room: roomName,
      startTime: openingTime,
      endTime: closingTime,
      capacity: seatLimit
    } = request.body;

    if (!courseName || !instructorName || !roomName || !openingTime || !closingTime || seatLimit === undefined) {
      return response.status(400).json({ success: false, message: "Kötelező kitölteni az összes mezőt." });
    }

    if (!isChronologicalRange(openingTime, closingTime)) {
      return response.status(400).json({ success: false, message: "A befejezés időpontja nem lehet a kezdés elött" });
    }

    const numericSeatLimit = Number(seatLimit);
    if (!Number.isInteger(numericSeatLimit) || numericSeatLimit < 1) {
      return response.status(400).json({ success: false, message: "A kapacitás egész szám legyen." });
    }

    const startDate = new Date(openingTime);
    const endDate = new Date(closingTime);

    // Ütközés: a meglévő óra kezdete az új vége előtt van ÉS
    // a meglévő óra vége az új kezdete után van.
    const roomConflicts = await database.select({ id: classTable.id }).from(classTable).where(allOf(
      equals(classTable.room, String(roomName).trim()),
      before(classTable.startTime, endDate),
      after(classTable.endTime, startDate)
    ));

    if (roomConflicts.length > 0) {
      return response.status(409).json({
        success: false,
        message: "A kivalasztott teremben erre az időpontra van már óra foglalva."
      });
    }

    await database.insert(classTable).values({
      subject: String(courseName).trim(),
      teacher: String(instructorName).trim(),
      room: String(roomName).trim(),
      startTime: startDate,
      endTime: endDate,
      capacity: numericSeatLimit
    });

    response.status(201).json({ success: true, message: "Az órát sikerült léterhozni." });
  } catch (problem) {
    forwardError(problem);
  }
});

// Óra törlése – az adatbázis CASCADE szabálya a jelentkezéseket is törli.
routeTable.delete("/:id", requireAdmin, async (request, response, forwardError) => {
  try {
    const classId = Number(request.params.id);

    if (!Number.isInteger(classId)) {
      return response.status(400).json({ success: false, message: "Hibás óraazonosító." });
    }

    const [classRecord] = await database.select().from(classTable).where(equals(classTable.id, classId));

    if (!classRecord) {
      return response.status(404).json({ success: false, message: "A keresett óra nem található." });
    }

    await database.delete(classTable).where(equals(classTable.id, classId));

    response.json({ success: true, message: "Az óra és a hozzá tartozó jelentkezések sikeresen törölve lettek." });
  } catch (problem) {
    forwardError(problem);
  }
});

module.exports = routeTable;
