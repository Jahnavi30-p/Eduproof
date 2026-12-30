const ExamProctor = artifacts.require("ExamProctor");

module.exports = async function (deployer) {
  await deployer.deploy(ExamProctor);
};