(async () => {
  const start = Date.now();
  const res = await fetch('http://localhost:3000/api/trips', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      destination: 'London',
      startLocation: 'New York',
      startDate: '2026-08-01',
      endDate: '2026-08-03',
      budget: 2000
    })
  });
  console.log("Time taken:", Date.now() - start, "ms");
  const data = await res.json();
  console.log("Result:", data.error || "Success");
})();
