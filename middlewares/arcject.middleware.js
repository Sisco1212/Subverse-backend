import aj from "../config/arcjet.js";

const arcjetMiddleware = async (req, res, next) => {
  try {
    const decision = await aj.protect(req, { requested: 1 });

    console.log("\n========== ARCJET DIAGNOSTICS ==========");
    console.log("Method:", req.method);
    console.log("URL:", req.originalUrl);
    console.log("IP:", req.ip);
    console.log("User Agent:", req.get("user-agent"));
    console.log("Origin:", req.get("origin"));
    console.log("Decision:", decision.conclusion);

    console.log(
      "Results:",
      decision.results?.map((result) => ({
        ruleId: result.ruleId,
        conclusion: result.conclusion,
        reason: result.reason,
      }))
    );

    console.log("========================================\n");

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({
          error: "Rate limit exceeded",
        });
      }

      if (decision.reason.isBot()) {
        return res.status(403).json({
          error: "Bot detected",
        });
      }

      return res.status(403).json({
        error: "Access denied",
      });
    }

    next();
  } catch (error) {
    console.error("Arcjet error:", error);
    next(error);
  }
};

export default arcjetMiddleware;
