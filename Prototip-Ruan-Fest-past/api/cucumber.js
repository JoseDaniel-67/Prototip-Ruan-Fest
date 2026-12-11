// Configuração do Cucumber (BDD). Roda com: npm test
module.exports = {
  default: {
    paths: ["features/**/*.feature"],
    require: ["features/support/**/*.js", "features/steps/**/*.js"],
    format: ["pretty", "html:reports/cucumber-report.html"]
  }
};
