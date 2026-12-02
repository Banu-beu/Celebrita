// Bakı vaxtı ilə bugünün tarixi: "2026-11-28"
const todayBaku = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Baku" });

module.exports = { todayBaku };
