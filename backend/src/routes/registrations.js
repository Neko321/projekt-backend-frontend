const webFramework = require("express");
const { eq: equals, and: allOf, sql: query } = require("drizzle-orm");
const { db: database } = require("../db/db");
const { lessons: classTable, registrations: signupTable } = require("../db/schema");
const { auth: verifyIdentity } = require("../middleware/auth");

const routeTable = webFramework.Router();
routeTable.use(verifyIdentity);

// A bejelentkezett látogató saját órái.
routeTable.get("/my", async (request, response, forwardError) => {
  try {
    const enrolledClasses = await database.select({
      registrationId: signupTable.id,
      lessonId: classTable.id,
      subject: classTable.subject,
      teacher: classTable.teacher,
      room: classTable.room,
      startTime: classTable.startTime,
      endTime: classTable.endTime
    }).from(signupTable)
      .innerJoin(classTable, equals(signupTable.lessonId, classTable.id))
      .where(equals(signupTable.userId, request.user.id))
      .orderBy(classTable.startTime);

    response.json({ success: true, registrations: enrolledClasses });
  } catch (problem) {
    forwardError(problem);
  }
});

// Jelentkezés egy órára.
routeTable.post("/:lessonId", async (request, response, forwardError) => {
  try {
    const classId = Number(request.params.lessonId);

    if (!Number.isInteger(classId)) {
      return response.status(400).json({ success: false, message: "Hibás óraazonosító." });
    }

    await database.transaction(async (transactionHandle) => {
      // A kiválasztott óra sorának zárolása megakadályozza,
      // hogy két párhuzamos kérés ugyanazt az utolsó helyet foglalja le.
      const [classRecord] = await transactionHandle.select().from(classTable)
        .where(equals(classTable.id, classId))
        .for("update");

      if (!classRecord) {
        const problem = new Error("A keresett óra nem található.");
        problem.status = 404;
        throw problem;
      }

      const [priorSignup] = await transactionHandle.select().from(signupTable).where(allOf(
        equals(signupTable.userId, request.user.id),
        equals(signupTable.lessonId, classId)
      ));

      if (priorSignup) {
        const problem = new Error("Erre az órára már jelentkeztél.");
        problem.status = 409;
        throw problem;
      }

      const [signupTally] = await transactionHandle.select({
        count: query`count(*)`
      }).from(signupTable).where(equals(signupTable.lessonId, classId));

      if (Number(signupTally.count) >= classRecord.capacity) {
        const problem = new Error("Sajnáljuk, a kiválasztott óra már betelt.");
        problem.status = 409;
        throw problem;
      }

      await transactionHandle.insert(signupTable).values({
        userId: request.user.id,
        lessonId: classId
      });
    });

    response.status(201).json({ success: true, message: "Sikeres jelentkeztés az órára!" });
  } catch (problem) {
    if (problem.status) {
      return response.status(problem.status).json({ success: false, message: problem.message });
    }
    if (problem.code === "ER_DUP_ENTRY") {
      return response.status(409).json({ success: false, message: "A választott órára már jelentkeztél." });
    }
    forwardError(problem);
  }
});

// Saját jelentkezés visszamondása.
routeTable.delete("/:registrationId", async (request, response, forwardError) => {
  try {
    const signupId = Number(request.params.registrationId);

    const [signup] = await database.select().from(signupTable).where(allOf(
      equals(signupTable.id, signupId),
      equals(signupTable.userId, request.user.id)
    ));

    if (!signup) {
      return response.status(404).json({ success: false, message: "A jelentkezés nem található." });
    }

    await database.delete(signupTable).where(equals(signupTable.id, signupId));

    response.json({ success: true, message: "A jelentkezésedet sikeresen visszavontad." });
  } catch (problem) {
    forwardError(problem);
  }
});

module.exports = routeTable;
