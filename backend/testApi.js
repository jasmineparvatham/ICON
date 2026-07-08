async function run() {
  try {
    const res = await fetch('http://localhost:5000/api/users/me/tasks', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    const text = await res.text();
    console.log('Status:', res.status);
    console.log('Data:', text);
  } catch (err) {
    console.log(err);
  }
}
run();
