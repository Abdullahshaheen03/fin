const API_URL = 'http://localhost:5000/students';

async function test() {
    try {
        console.log('--- Testing GET /students ---');
        let res = await fetch(API_URL);
        console.log('Status:', res.status);
        console.log('Data:', await res.json());

        console.log('\n--- Testing POST /students ---');
        res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: '999', name: 'Test Student', level: 1 })
        });
        console.log('Status:', res.status);
        console.log('Data:', await res.json());

        console.log('\n--- Testing PUT /students/999 (Update Name) ---');
        res = await fetch(`${API_URL}/999`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: 'Updated Test Student' })
        });
        console.log('Status:', res.status);
        console.log('Data:', await res.json());

        console.log('\n--- Testing PUT /students/999 (Level Up) ---');
        res = await fetch(`${API_URL}/999`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ level: 2 })
        });
        console.log('Status:', res.status);
        console.log('Data:', await res.json());

        console.log('\n--- Testing DELETE /students/999 ---');
        res = await fetch(`${API_URL}/999`, { method: 'DELETE' });
        console.log('Status:', res.status);
        console.log('Data:', await res.json());
    } catch (err) {
        console.error('Test Failed:', err);
    }
}

// Wait for server to start
setTimeout(test, 2000);
