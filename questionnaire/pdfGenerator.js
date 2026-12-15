'use strict';

const { generateQuestionnairePdfBytes, buildQuestionnaireSections } = require('./public/pdfClient');

function generateQuestionnairePdf(data) {
  return Buffer.from(generateQuestionnairePdfBytes(data));
}

module.exports = {
  generateQuestionnairePdf,
  buildQuestionnaireSections
};
