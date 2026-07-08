const runTest = async () => {
  const timestamp = Date.now();
  const ownerEmail = `owner_${timestamp}@example.com`;
  const memberEmail = `member_${timestamp}@example.com`;
  
  try {
    // 1. Create Owner User
    const ownerRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Team Owner', email: ownerEmail, username: `owner_${timestamp}`, password: 'Password123!'
      })
    });
    const ownerCookies = ownerRes.headers.get('set-cookie');
    const ownerData = await ownerRes.json();
    console.log('Owner created:', ownerData.username);

    await fetch('http://localhost:5000/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Cookie': ownerCookies },
      body: JSON.stringify({ profileCompleted: true })
    });

    // 2. Create Member User
    const memberRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Team Member', email: memberEmail, username: `member_${timestamp}`, password: 'Password123!'
      })
    });
    const memberCookies = memberRes.headers.get('set-cookie');
    const memberData = await memberRes.json();
    console.log('Member created:', memberData.username);

    // 3. Create Team (as Owner)
    const teamRes = await fetch('http://localhost:5000/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cookie': ownerCookies },
      body: JSON.stringify({
        teamName: 'Test Org',
        username: `org_${timestamp}`,
        description: 'Testing team architecture',
        visibility: 'Public'
      })
    });
    const teamData = await teamRes.json();
    console.log('Team created:', teamData.teamName);

    // 4. Search Teams
    const searchRes = await fetch(`http://localhost:5000/api/teams/search?search=${teamData.username}`, {
      method: 'GET',
      headers: { 'Cookie': ownerCookies }
    });
    const searchData = await searchRes.json();
    console.log('Search found team?', searchData.length > 0 ? 'Yes' : 'No');

    // 5. Create Team Project
    const projRes = await fetch(`http://localhost:5000/api/teams/${teamData._id}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cookie': ownerCookies },
      body: JSON.stringify({
        name: 'Team Alpha Project',
        description: 'A project owned by the team'
      })
    });
    const projData = await projRes.json();
    console.log('Team project created:', projData.name);

    // 6. Invite Member to Team
    const inviteRes = await fetch(`http://localhost:5000/api/teams/${teamData._id}/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cookie': ownerCookies },
      body: JSON.stringify({
        username: memberData.username,
        message: 'Join us!'
      })
    });
    const inviteData = await inviteRes.json();
    console.log('Invite sent, status:', inviteRes.status);

    // 7. Accept Invite (as Member)
    const acceptRes = await fetch(`http://localhost:5000/api/teams/requests/${inviteData._id}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Cookie': memberCookies },
      body: JSON.stringify({
        action: 'Accept'
      })
    });
    console.log('Invite accepted, status:', acceptRes.status);

    // 8. Verify Member is in Team
    const finalTeamRes = await fetch(`http://localhost:5000/api/teams/${teamData.username}`, {
      method: 'GET',
      headers: { 'Cookie': memberCookies }
    });
    const finalTeamData = await finalTeamRes.json();
    const isMember = finalTeamData.members.some(m => m.user.username === memberData.username);
    console.log('Is member correctly added to Team Profile?', isMember ? 'Yes' : 'No');

  } catch (error) {
    console.error('Test failed:', error);
  }
};

runTest();
