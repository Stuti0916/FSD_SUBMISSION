const votes = {
  JavaScript: 0,
  Python: 0,
  Java: 0
};

function vote(language) {
  votes[language]++;
  updateVotes(language);
}

function updateVotes(language) {
  if (language === 'JavaScript') {
    document.getElementById('js-votes').textContent = votes['JavaScript'];
  } else if (language === 'Python') {
    document.getElementById('python-votes').textContent = votes['Python'];
  } else if (language === 'Java') {
    document.getElementById('java-votes').textContent = votes['Java'];
  }
}
