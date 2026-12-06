const tokenTools = require("jsonwebtoken");

const findSigningKey = () => process.env.JWT_SECRET || "development-secret-change-before-deploy";

const verifyIdentity = (request, response, continueRequest) => {
  const credentialsHeader = request.headers.authorization || "";

  if (!credentialsHeader.startsWith("Bearer ")) {
    return response.status(401).json({
      success: false,
      message: "Jelentkezz be, ha ezt a funkciót szeretnéd használni."
    });
  }

  try {
    const accessToken = credentialsHeader.substring(7);
    request.user = tokenTools.verify(accessToken, findSigningKey());
    continueRequest();
  } catch (failure) {
    return response.status(401).json({
      success: false,
      message: "Lejárt a bejelentkezés. Ha folytatni szeretnéd jelentkezz be újra,"
    });
  }
};

const requireAdmin = (request, response, continueRequest) => {
  if (!request.user || request.user.role !== "admin") {
    return response.status(403).json({
      success: false,
      message: "A művelethez adminisztrátori jogosultság kell."
    });
  }
  continueRequest();
};

module.exports = { auth: verifyIdentity, adminOnly: requireAdmin, getSecret: findSigningKey };
