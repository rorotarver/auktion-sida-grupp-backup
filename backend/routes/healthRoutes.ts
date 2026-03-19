import { app } from '../server';
import { testDataBaseConnection } from '../data/mysql';


app.get("/api/health/db", async (req, res) => {
const ok = await testDataBaseConnection();
res.status(ok ? 200 : 500).json({ ok });
});