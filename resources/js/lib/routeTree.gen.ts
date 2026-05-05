// Route tree configuration
import { Route as rootRouteImport } from '../pages/RootLayout'
import { Route as TrackingRouteImport } from '../pages/user/TrackingPage'
import { Route as SearchRouteImport } from '../pages/SearchPage'
import { Route as FavoritesRouteImport } from '../pages/user/FavoritesPage'
import { Route as CheckoutRouteImport } from '../pages/user/CheckoutPage'
import { Route as CartRouteImport } from '../pages/user/CartPage'
import { Route as AdminRouteImport } from '../pages/admin/AdminPage'
import { Route as IndexRouteImport } from '../pages/HomePage'
import { Route as ProductIdRouteImport } from '../pages/ProductPage'
import { Route as AuthRouteImport } from '../pages/auth/AuthPage'
import { Route as CustomerAccountRouteImport } from '../pages/user/CustomerAccountPage'
import { Route as MyOrdersRouteImport } from '../pages/user/MyOrdersPage'

const TrackingRoute = TrackingRouteImport.update({
  id: '/tracking',
  path: '/tracking',
  getParentRoute: () => rootRouteImport,
} as any)
const SearchRoute = SearchRouteImport.update({
  id: '/search',
  path: '/search',
  getParentRoute: () => rootRouteImport,
} as any)
const FavoritesRoute = FavoritesRouteImport.update({
  id: '/favorites',
  path: '/favorites',
  getParentRoute: () => rootRouteImport,
} as any)
const CheckoutRoute = CheckoutRouteImport.update({
  id: '/checkout',
  path: '/checkout',
  getParentRoute: () => rootRouteImport,
} as any)
const CartRoute = CartRouteImport.update({
  id: '/cart',
  path: '/cart',
  getParentRoute: () => rootRouteImport,
} as any)
const AdminRoute = AdminRouteImport.update({
  id: '/adminpage',
  path: '/adminpage',
  getParentRoute: () => rootRouteImport,
} as any)
const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport,
} as any)
const ProductIdRoute = ProductIdRouteImport.update({
  id: '/product/$id',
  path: '/product/$id',
  getParentRoute: () => rootRouteImport,
} as any)
const AuthRoute = AuthRouteImport.update({
  id: '/auth',
  path: '/auth',
  getParentRoute: () => rootRouteImport,
} as any)
const MyOrdersRoute = MyOrdersRouteImport.update({
  id: '/myorders',
  path: '/myorders',
  getParentRoute: () => rootRouteImport,
} as any)
const CustomerAccountRoute = CustomerAccountRouteImport.update({
  id: '/customeraccountpage',
  path: '/customeraccountpage',
  getParentRoute: () => rootRouteImport,
} as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/adminpage': typeof AdminRoute
  '/cart': typeof CartRoute
  '/checkout': typeof CheckoutRoute
  '/favorites': typeof FavoritesRoute
  '/search': typeof SearchRoute
  '/tracking': typeof TrackingRoute
  '/product/$id': typeof ProductIdRoute
  '/auth': typeof AuthRoute
  '/customeraccountpage': typeof CustomerAccountRoute
  '/myorders': typeof MyOrdersRoute
}
export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/adminpage': typeof AdminRoute
  '/cart': typeof CartRoute
  '/checkout': typeof CheckoutRoute
  '/favorites': typeof FavoritesRoute
  '/search': typeof SearchRoute
  '/tracking': typeof TrackingRoute
  '/product/$id': typeof ProductIdRoute
  '/auth': typeof AuthRoute
  '/customeraccountpage': typeof CustomerAccountRoute
  '/myorders': typeof MyOrdersRoute
}
export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/adminpage': typeof AdminRoute
  '/cart': typeof CartRoute
  '/checkout': typeof CheckoutRoute
  '/favorites': typeof FavoritesRoute
  '/search': typeof SearchRoute
  '/tracking': typeof TrackingRoute
  '/product/$id': typeof ProductIdRoute
  '/auth': typeof AuthRoute
  '/customeraccountpage': typeof CustomerAccountRoute
  '/myorders': typeof MyOrdersRoute
}
export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths:
    | '/'
    | '/adminpage'
    | '/cart'
    | '/checkout'
    | '/favorites'
    | '/search'
    | '/tracking'
    | '/product/$id'
    | '/auth'
    | '/customeraccountpage'
    | '/myorders'
  fileRoutesByTo: FileRoutesByTo
  to:
    | '/'
    | '/adminpage'
    | '/cart'
    | '/checkout'
    | '/favorites'
    | '/search'
    | '/tracking'
    | '/product/$id'
    | '/auth'
    | '/customeraccountpage'
    | '/myorders'
  id:
    | '__root__'
    | '/'
    | '/adminpage'
    | '/cart'
    | '/checkout'
    | '/favorites'
    | '/search'
    | '/tracking'
    | '/product/$id'
    | '/auth'
    | '/customeraccountpage'
    | '/myorders'
  fileRoutesById: FileRoutesById
}
export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  AdminRoute: typeof AdminRoute
  CartRoute: typeof CartRoute
  CheckoutRoute: typeof CheckoutRoute
  FavoritesRoute: typeof FavoritesRoute
  SearchRoute: typeof SearchRoute
  TrackingRoute: typeof TrackingRoute
  ProductIdRoute: typeof ProductIdRoute
  AuthRoute: typeof AuthRoute
  CustomerAccountRoute: typeof CustomerAccountRoute
  MyOrdersRoute: typeof MyOrdersRoute
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/tracking': {
      id: '/tracking'
      path: '/tracking'
      fullPath: '/tracking'
      preLoaderRoute: typeof TrackingRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/search': {
      id: '/search'
      path: '/search'
      fullPath: '/search'
      preLoaderRoute: typeof SearchRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/favorites': {
      id: '/favorites'
      path: '/favorites'
      fullPath: '/favorites'
      preLoaderRoute: typeof FavoritesRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/checkout': {
      id: '/checkout'
      path: '/checkout'
      fullPath: '/checkout'
      preLoaderRoute: typeof CheckoutRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/cart': {
      id: '/cart'
      path: '/cart'
      fullPath: '/cart'
      preLoaderRoute: typeof CartRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/adminpage': {
      id: '/adminpage'
      path: '/adminpage'
      fullPath: '/adminpage'
      preLoaderRoute: typeof AdminRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/': {
      id: '/'
      path: '/'
      fullPath: '/'
      preLoaderRoute: typeof IndexRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/product/$id': {
      id: '/product/$id'
      path: '/product/$id'
      fullPath: '/product/$id'
      preLoaderRoute: typeof ProductIdRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/auth': {
      id: '/auth'
      path: '/auth'
      fullPath: '/auth'
      preLoaderRoute: typeof AuthRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/customeraccountpage': {
      id: '/customeraccountpage'
      path: '/customeraccountpage'
      fullPath: '/customeraccountpage'
      preLoaderRoute: typeof CustomerAccountRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/myorders': {
      id: '/myorders'
      path: '/myorders'
      fullPath: '/myorders'
      preLoaderRoute: typeof MyOrdersRouteImport
      parentRoute: typeof rootRouteImport
    }
  }
}

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  AdminRoute: AdminRoute,
  CartRoute: CartRoute,
  CheckoutRoute: CheckoutRoute,
  FavoritesRoute: FavoritesRoute,
  SearchRoute: SearchRoute,
  TrackingRoute: TrackingRoute,
  ProductIdRoute: ProductIdRoute,
  AuthRoute: AuthRoute,
  CustomerAccountRoute: CustomerAccountRoute,
  MyOrdersRoute: MyOrdersRoute,
}
export const routeTree = rootRouteImport
  ._addFileChildren(rootRouteChildren)
  ._addFileTypes<FileRouteTypes>()
