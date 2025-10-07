const votes = {
  JavaScript: 0,
  Python: 0,
  Java: 0,
};

function vote(language) {
  votes[language]++;
  updateVotes();
  console.log(`You voted for ${language}`);
}

function updateVotes() {
  for (let lang in votes) {
    document.getElementById(lang).textContent = votes[lang];
  }
}
