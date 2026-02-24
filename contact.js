/* ==================== CONTACT PAGE FUNCTIONS ==================== */
const teamMembers = [
  { name: 'Romo, Zyron', pic: './illustration/member.jpg' },
  { name: 'Magbanua, Jhon Rey', pic: './illustration/member2.jpg' },
  { name: 'Gabriel, Jhon Rey', pic: './illustration/member3.jpg' },
  { name: 'Golingay, Sharlo', pic: './illustration/member4.jpg' },
  { name: 'Castro, Troy John', pic: './illustration/member5.jpg' },
  { name: 'Ocenar, Elton John', pic: './illustration/member6.jpg' },
  { name: 'Mandilag, Janna Jean', pic: './illustration/member7.jpg' },
  { name: 'Cedo, Klyde Ethan D.', pic: './illustration/profile.png' },
];

function showMemberPopup(index) {
  const popup = document.getElementById('teamPopup');
  const overlay = document.getElementById('overlay');
  const memberPic = document.getElementById('memberPic');
  const memberName = document.getElementById('memberName');

  if (popup && overlay && memberPic && memberName) {
    memberPic.src = teamMembers[index].pic;
    memberPic.onerror = function() {
      this.src = 'https://via.placeholder.com/180?text=Team+Member';
    };
    memberName.innerText = teamMembers[index].name;
    popup.classList.add('active');
    overlay.classList.add('active');
  }
}

function closeMemberPopup() {
  const popup = document.getElementById('teamPopup');
  const overlay = document.getElementById('overlay');
  
  if (popup && overlay) {
    popup.classList.remove('active');
    overlay.classList.remove('active');
  }
}