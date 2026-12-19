
export default async function handler(req, res) {
  res.setHeader(
    "Cache-Control",
    "s-maxage=15, stale-while-revalidate=30"
  );

  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "API key missing",
      message: "API_FOOTBALL_KEY fehlt in Vercel."
    });
  }

  const allowedParams = [
    "live",
    "league",
    "season",
    "date",
    "team",
    "timezone"
  ];

  const params = new URLSearchParams();

  for (const name of allowedParams) {
    const value = req.query?.[name];

    if (typeof value === "string" && value.trim()) {
      params.set(name, value.trim());
    }
  }

  if (![...params.keys()].length) {
    params.set("live", "all");
  }

  try {
    const response = await fetch(
      `https://v3.football.api-sports.io/fixtures?${params}`,
      {
        headers: {
          "x-apisports-key": apiKey
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Football API request failed",
        details: data
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(502).json({
      error: "Could not reach Football API",
      message: error.message
    });
  }
}
