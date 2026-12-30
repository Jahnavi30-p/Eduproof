const BadgeRegistry = artifacts.require("BadgeRegistry");

module.exports = function (deployer) {
  deployer.deploy(BadgeRegistry);
};