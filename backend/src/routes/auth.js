const webFramework = require("express");
const passwordTools = require("bcryptjs");
const tokenTools = require("jsonwebtoken");
const { eq: equals } = require("drizzle-orm");
const { db: database } = require("../db/db");
const { users: userTable } = require("../db/schema");
const { auth: verifyIdentity, getSecret: findSigningKey } = require("../middleware/auth");

const routeTable = webFramework.Router();

const issueAccessToken = (account) => tokenTools.sign(
  { id: account.id, email: account.email, role: account.role },
  findSigningKey(),
  { expiresIn: "8h" }
);

const toPublicProfile = (account) => ({
  id: account.id,
  name: account.name,
  email: account.email,
  role: account.role
});

// Látogatói regisztráció. A role-t a kliens nem állíthatja adminra.
routeTable.post("/register", async (request, response, forwardError) => {
  try {
    const { name: fullName, email: emailAddress, password: rawPassword } = request.body;

    if (!fullName || !emailAddress || !rawPassword) {
      return response.status(400).json({ success: false, message: "Kötelező az összes mezőt kitölteni." });
    }

    if (String(rawPassword).length < 6) {
      return response.status(400).json({ success: false, message: "A jelszónak legalább 6 karakteresnek kell állnia." });
    }

    const canonicalEmail = String(emailAddress).trim().toLowerCase();
    const [matchingAccount] = await database.select().from(userTable).where(equals(userTable.email, canonicalEmail));

    if (matchingAccount) {
      return response.status(409).json({ success: false, message: "Ezzel az e-mail címmel már regisztráltak." });
    }

    const passwordDigest = await passwordTools.hash(rawPassword, 10);

    await database.insert(userTable).values({
      name: String(fullName).trim(),
      email: canonicalEmail,
      password: passwordDigest,
      role: "visitor"
    });

    const [createdAccount] = await database.select().from(userTable).where(equals(userTable.email, canonicalEmail));

    return response.status(201).json({
      success: true,
      message: "Sikeres regisztráció!",
      token: issueAccessToken(createdAccount),
      user: toPublicProfile(createdAccount)
    });
  } catch (problem) {
    if (problem.code === "ER_DUP_ENTRY") {
      return response.status(409).json({ success: false, message: "Ezzel az e-mail címmel már regisztráltak." });
    }
    forwardError(problem);
  }
});

routeTable.post("/login", async (request, response, forwardError) => {
  try {
    const { email: emailAddress, password: rawPassword } = request.body;

    if (!emailAddress || !rawPassword) {
      return response.status(400).json({ success: false, message: "Add meg az e-mail címed és jelszavad." });
    }

    const canonicalEmail = String(emailAddress).trim().toLowerCase();
    const [account] = await database.select().from(userTable).where(equals(userTable.email, canonicalEmail));

    if (!account) {
      return response.status(401).json({ success: false, message: "Hibás e-mail vagy jelszó." });
    }

    const passwordMatches = await passwordTools.compare(rawPassword, account.password);

    if (!passwordMatches) {
      return response.status(401).json({ success: false, message: "Hibás e-mail vagy jelszó." });
    }

    return response.status(200).json({
      success: true,
      message: "A bejelentkezés sikeres.",
      token: issueAccessToken(account),
      user: toPublicProfile(account)
    });
  } catch (problem) {
    forwardError(problem);
  }
});

routeTable.get("/me", verifyIdentity, async (request, response, forwardError) => {
  try {
    const [account] = await database.select().from(userTable).where(equals(userTable.id, request.user.id));
    if (!account) {
      return response.status(404).json({ success: false, message: "A felhasználó nem található." });
    }

    response.json({ success: true, user: toPublicProfile(account) });
  } catch (problem) {
    forwardError(problem);
  }
});

module.exports = routeTable;