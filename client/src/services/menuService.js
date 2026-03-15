import api from "./api";

class MenuService {

  async getMenus() {
    const response = await api.get("/menus");
    return response.data;
  }

  async createMenu(data) {
    const response = await api.post("/menus", data);
    return response.data;
  }

  async updateMenu(id, data) {
    const response = await api.put(`/menus/${id}`, data);
    return response.data;
  }

  async deleteMenu(id) {
    await api.delete(`/menus/${id}`);
  }
}

export default new MenuService();