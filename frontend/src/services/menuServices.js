import axiosInstance from "./axiosInstance";

export const menuService = {
  getPublicMenu: (restaurantId) =>
    axiosInstance.get(`/restaurants/${restaurantId}/menu`),
  getMenuItems: (restaurantId, params) =>
    axiosInstance.get(`/restaurants/${restaurantId}/menu/items`, { params }),
  getFullMenu: (restaurantId) =>
    axiosInstance.get(`/menus/manage/${restaurantId}`),
  createMenu: (body) => axiosInstance.post("/menus/manage", body),
  addMenuItem: (restaurantId, item) =>
    axiosInstance.post(`/menus/manage/${restaurantId}/items`, item),
  updateMenuItem: (restaurantId, id, item) =>
    axiosInstance.put(`/menus/manage/${restaurantId}/items/${id}`, item),
  toggleItem: (restaurantId, id) =>
    axiosInstance.patch(`/menus/manage/${restaurantId}/items/${id}/toggle`),
  deleteMenuItem: (restaurantId, id) =>
    axiosInstance.delete(`/menus/manage/${restaurantId}/items/${id}`),
  toggleMenuActive: (restaurantId) =>
    axiosInstance.patch(`/menus/manage/${restaurantId}/toggle-active`),
  uploadImage: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return axiosInstance.post("/upload/menu-item", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  createMenuForRestaurant: (restaurantId, items) =>
    axiosInstance.post("/menus/manage", { restaurantId, items }),

  getMenuWithRating: async (restaurantId) => {
    const [menuRes, ratingRes] = await Promise.allSettled([
      axiosInstance.get(`/restaurants/${restaurantId}/menu`),
      axiosInstance.get(`/reviews/${restaurantId}/rating`),
    ]);
    return {
      menu: menuRes.status === "fulfilled" ? menuRes.value.data.data : null,
      rating:
        ratingRes.status === "fulfilled" ? ratingRes.value.data.data : null,
    };
  },
};
