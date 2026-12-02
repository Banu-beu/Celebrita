const { MenuPackages, toClientPackage } = require("./package.model");

const listPackages = async (req, res) => {
  const packages = await MenuPackages.findAll({ order: [["sortOrder", "ASC"], ["id", "ASC"]] });
  res.status(200).json({ data: packages.map(toClientPackage) });
};

module.exports = { listPackages };
