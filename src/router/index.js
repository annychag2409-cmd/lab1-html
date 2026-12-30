import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import CatalogView from "../views/CatalogView.vue";
import DetailView from "../views/DetailView.vue";
import CollectionView from "../views/CollectionView.vue";
import CheckoutView from "../views/CheckoutView.vue";
import NotFoundView from "../views/NotFoundView.vue";

const routes = [
  { path: "/", name: "home", component: HomeView },
  { path: "/catalog", name: "catalog", component: CatalogView },
  { path: "/trip/:id", alias: "/item/:id", name: "detail", component: DetailView },
  { path: "/collection", name: "collection", component: CollectionView },
  { path: "/checkout", name: "checkout", component: CheckoutView },
  { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundView }
];

export default createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 };
  }
});
