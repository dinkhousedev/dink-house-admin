// Test the Next.js login API endpoint
async function testLogin() {
  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@dinkhouse.com',
        password: 'DevPassword123!'
      })
    });

    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));

    if (response.ok && data.success) {
      console.log('\n✓ Login successful!');
      console.log('User:', data.user?.email);
      console.log('User type:', data.user?.user_type);
      console.log('Role:', data.user?.profile?.role);
    } else {
      console.log('\n✗ Login failed');
      console.log('Error:', data.error);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testLogin();