const ExamViolation = artifacts.require("ExamViolation");

module.exports = function (deployer) {
    deployer.deploy(ExamViolation);
};