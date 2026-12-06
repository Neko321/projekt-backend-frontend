const pathTools = require("path");
require("dotenv").config({ path: pathTools.resolve(__dirname, "../../.env") });

const passwordTools = require("bcryptjs");
const { eq: equals } = require("drizzle-orm");
const { db: database, pool: connectionPool } = require("./db/db");
const { users: userTable } = require("./db/schema");

async function provisionAdministrator() {
  const displayName = process.env.ADMIN_NAME || "Iskolai Admin";
  const emailAddress = (process.env.ADMIN_EMAIL || "admin@iskola.hu").toLowerCase();
  const initialPassword = process.env.ADMIN_PASSWORD || "Admin123!";

  const [matchingAccount] = await database.select().from(userTable).where(equals(userTable.email, emailAddress));
  const passwordDigest = await passwordTools.hash(initialPassword, 10);

  if (matchingAccount) {
    await database.update(userTable).set({ name: displayName, password: passwordDigest, role: "admin" }).where(equals(userTable.id, matchingAccount.id));
    console.log("A felhasználó admin jogosultságot kapott:", emailAddress);
  } else {
    await database.insert(userTable).values({ name: displayName, email: emailAddress, password: passwordDigest, role: "admin" });
    console.log("Admin felhasználó létrehozva:", emailAddress);
  }
}

provisionAdministrator()
  .catch((problem) => {
    console.error("Admin létrehozási hiba:", problem);
    process.exitCode = 1;
  })
  .finally(async () => {
    await connectionPool.end();
  });
