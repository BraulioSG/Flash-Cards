function preprocessText(text) {
  text = text.trim()
  text = text.toLowerCase();
  return text;
}

module.exports = {
  preprocessText
}