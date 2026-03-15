const Menu = require("../models/Menu");

/* Get all menus */
exports.getMenus = async (req, res) => {
  try {
    const menus = await Menu.find({ isActive: true }).sort({ order: 1 });
    res.json(menus);
  } catch (error) {
    res.status(500).json({ message: "Error fetching menus" });
  }
};

/* Create new menu */
exports.createMenu = async (req, res) => {
  try {
    const menu = new Menu(req.body);
    await menu.save();
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: "Error creating menu" });
  }
};

/* Update menu */
exports.updateMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: "Error updating menu" });
  }
};

/* Delete menu */
exports.deleteMenu = async (req, res) => {
  try {
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ message: "Menu deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting menu" });
  }
};