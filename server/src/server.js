import app from "./app.js";

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Ticket booking API running on http://localhost:${PORT}`));
