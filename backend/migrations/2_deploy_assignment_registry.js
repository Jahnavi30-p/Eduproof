const AssignmentRegistry = artifacts.require("AssignmentRegistry");

module.exports = function (deployer) {
  deployer.deploy(AssignmentRegistry);
};