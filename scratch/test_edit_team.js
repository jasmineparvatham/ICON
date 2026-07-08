const runTest = async () => {
  const timestamp = Date.now();
  const ownerEmail = `edit_owner_${timestamp}@example.com`;
  
  try {
    // 1. Create Owner User
    const ownerRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Edit Owner', email: ownerEmail, username: `edit_owner_${timestamp}`, password: 'Password123!'
      })
    });
    const ownerCookies = ownerRes.headers.get('set-cookie');
    const ownerData = await ownerRes.json();
    console.log('Owner created:', ownerData.username);

    // 2. Create Team
    const teamRes = await fetch('http://localhost:5000/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cookie': ownerCookies },
      body: JSON.stringify({
        teamName: 'Pre Edit Team',
        username: `edit_team_${timestamp}`,
        description: 'Before Edit',
        visibility: 'Public'
      })
    });
    const teamData = await teamRes.json();
    console.log('Team created:', teamData.teamName);

    // 3. Edit Team
    const editRes = await fetch(`http://localhost:5000/api/teams/${teamData._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Cookie': ownerCookies },
      body: JSON.stringify({
        teamName: 'Post Edit Team',
        description: 'After Edit',
        skillsRequired: ['React', 'Node']
      })
    });
    const editData = await editRes.json();
    console.log('Team edited, new name:', editData.teamName);

  } catch (error) {
    console.error('Test failed:', error);
  }
};

runTest();
