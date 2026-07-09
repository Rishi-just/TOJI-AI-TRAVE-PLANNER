const fs = require('fs');
let content = fs.readFileSync('src/pages/BudgetPlanner.tsx', 'utf8');

const oldFuncStart = `export default function BudgetPlanner() {
  const [totalBudget, setTotalBudget] = useState(() => {`;

const newFuncStart = `export default function BudgetPlanner() {
  const [plannedTrip, setPlannedTrip] = useState<any>(null);
  useEffect(() => {
    const tripStr = localStorage.getItem('planned_trip');
    if (tripStr) {
      try { setPlannedTrip(JSON.parse(tripStr)); } catch (e) {}
    }
  }, []);

  const [totalBudget, setTotalBudget] = useState(() => {`;

content = content.replace(oldFuncStart, newFuncStart);

const oldHeaderEnd = `</header>`;
const newHeaderEnd = `</header>
      {!plannedTrip ? (
        <div className="bg-[#1A1625] border border-white/5 rounded-[24px] p-10 text-center shadow-lg mt-10">
          <p className="text-slate-400">Plan a trip first to start managing your budget.</p>
        </div>
      ) : (
      <>`;

content = content.replace(oldHeaderEnd, newHeaderEnd);

const oldMainEnd = `</main>`;
const newMainEnd = `</>)}</main>`;

content = content.replace(oldMainEnd, newMainEnd);

fs.writeFileSync('src/pages/BudgetPlanner.tsx', content);
